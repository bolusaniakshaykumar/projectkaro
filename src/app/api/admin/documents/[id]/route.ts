import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { renderInvoicePdf, type InvoiceData } from "@/lib/server/invoice-pdf";
import { documentEmail, paymentReceiptEmail, sendMail } from "@/lib/server/mailer";
import { getDocument, getOrCreateDocument, markDocumentEmailed, updateDocumentIfUnchanged } from "@/lib/server/payments-store";
import { track } from "@/lib/server/crm";
import { brandedPayUrl, documentFilename } from "@/lib/server/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function load(params: { id: string }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return null;
  return getDocument(id);
}

/** Download (or view inline) an invoice/receipt PDF. Admin only. */
export async function GET(req: Request, ctx: Ctx) {
  const params = await ctx.params;
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  const doc = await load(params);
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  const pdf = await renderInvoicePdf(JSON.parse(doc.data) as InvoiceData);
  const download = new URL(req.url).searchParams.get("download") === "1";
  return new Response(new Blob([pdf as BlobPart], { type: "application/pdf" }), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${download ? "attachment" : "inline"}; filename="${documentFilename(doc)}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

/** { action: "resend" } emails the PDF to the client again. */
export async function POST(request: Request, ctx: Ctx) {
  const params = await ctx.params;
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const action = body?.action;
  if (action === "record-payment") return recordPayment(params, body);
  if (action !== "resend") return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  const doc = await load(params);
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  const data = JSON.parse(doc.data) as InvoiceData;
  if (!data.customer.email) return NextResponse.json({ error: "This client has no email." }, { status: 400 });
  const pdf = await renderInvoicePdf(data);
  const mail = data.manual
    ? documentEmail({ name: data.customer.name, kind: data.kind, number: data.number, total: data.total, paidTotal: data.paidTotal, dueDate: data.dueDate })
    : paymentReceiptEmail({
    name: data.customer.name,
    purpose: data.description,
    linkId: data.linkId,
    paidNow: data.paidNow ?? data.paidTotal,
    totalPaid: data.paidTotal,
    total: data.total,
    url: brandedPayUrl(data.linkId),
    document: { kind: data.kind, number: data.number },
  });
  await sendMail({
    to: data.customer.email,
    ...mail,
    attachments: [{ filename: documentFilename(doc), content: pdf, contentType: "application/pdf" }],
  });
  await markDocumentEmailed(doc.id);
  return NextResponse.json({ success: true });
}

const clean = (v: unknown, max: number) =>
  String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

/**
 * Records a later payment (for example the balance after an advance) against a hand-issued invoice:
 * the invoice keeps its number and now lists every payment, and a receipt is issued for this payment.
 */
async function recordPayment(params: { id: string }, body: any) {
  const doc = await load(params);
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  const inv = JSON.parse(doc.data) as InvoiceData;
  if (doc.kind !== "invoice" || !inv.manual)
    return NextResponse.json({ error: "Payments can be recorded only on invoices issued by hand. Payment-link invoices update by themselves." }, { status: 400 });
  const balance = Math.round((inv.total - inv.paidTotal) * 100) / 100;
  if (balance <= 0) return NextResponse.json({ error: "This invoice is already fully paid." }, { status: 400 });
  const amount = Math.round((Number(body?.amount) || 0) * 100) / 100;
  if (!(amount > 0) || amount > balance) return NextResponse.json({ error: `Enter an amount between ₹1 and the balance (₹${balance}).` }, { status: 400 });
  const date = String(body?.date ?? "");
  const when = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T12:00:00+05:30`) : new Date();
  if (Number.isNaN(when.getTime())) return NextResponse.json({ error: "Enter a valid payment date." }, { status: 400 });

  const payment = { id: clean(body?.reference, 60) || "-", time: when.toISOString(), method: clean(body?.method, 60) || "Bank transfer", amount };
  const paidTotal = Math.round((inv.paidTotal + amount) * 100) / 100;
  const payments = [...inv.payments, payment].sort((a, b) => a.time.localeCompare(b.time));
  const updated: InvoiceData = { ...inv, paidTotal, payments };
  if (!(await updateDocumentIfUnchanged(doc.id, doc.paid_total, paidTotal, updated)))
    return NextResponse.json({ error: "This invoice just changed. Reload and try again." }, { status: 409 });

  const receipt = await getOrCreateDocument(doc.link_id, "receipt", paidTotal, payment.time, (number) => ({
    ...updated,
    kind: "receipt",
    number,
    issuedAt: new Date().toISOString(),
    paidNow: amount,
    againstInvoice: doc.number,
    dueDate: undefined,
  }));

  const full = paidTotal >= inv.total;
  await track(
    { name: inv.customer.name, email: inv.customer.email, phone: inv.customer.phone, source: "invoice", stage: full ? "Paid" : undefined },
    { type: "payment", summary: `₹${amount} received against ${doc.number}${full ? " (fully paid)" : ""}`, ref: doc.link_id },
  );

  let emailed = false;
  if (body?.sendEmail && inv.customer.email && receipt) {
    try {
      const rdata = JSON.parse(receipt.data) as InvoiceData;
      const attachments = [{ filename: documentFilename(receipt), content: await renderInvoicePdf(rdata), contentType: "application/pdf" }];
      if (full) attachments.push({ filename: documentFilename(doc), content: await renderInvoicePdf(updated), contentType: "application/pdf" });
      const mail = documentEmail({ name: inv.customer.name, kind: "receipt", number: receipt.number, total: inv.total, paidTotal, dueDate: inv.dueDate });
      await sendMail({ to: inv.customer.email, ...mail, attachments });
      await markDocumentEmailed(receipt.id);
      emailed = true;
    } catch (e: any) {
      console.error("Receipt email failed:", e?.message);
    }
  }
  return NextResponse.json({ success: true, paidTotal, balance: Math.max(0, inv.total - paidTotal), receipt: receipt ? { id: receipt.id, number: receipt.number } : null, emailed });
}
