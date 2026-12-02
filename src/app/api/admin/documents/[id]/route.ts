import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { renderInvoicePdf, type InvoiceData } from "@/lib/server/invoice-pdf";
import { documentEmail, paymentReceiptEmail, sendMail } from "@/lib/server/mailer";
import { getDocument, markDocumentEmailed } from "@/lib/server/payments-store";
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
  const { action } = await request.json().catch(() => ({ action: null }));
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
