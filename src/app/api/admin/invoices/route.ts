import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { renderInvoicePdf, type InvoiceData, type InvoiceItem } from "@/lib/server/invoice-pdf";
import { documentEmail, sendMail } from "@/lib/server/mailer";
import {
  createManualDocument,
  DOC_NUMBER_PATTERN,
  DocumentNumberTaken,
  getDb,
  listAllDocuments,
  markDocumentEmailed,
  peekNextNumber,
} from "@/lib/server/payments-store";
import { documentFilename } from "@/lib/server/payments";
import { track } from "@/lib/server/crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

/** YYYY-MM-DD (IST calendar date) to an ISO timestamp at midday IST. */
function istNoon(date: string): string | null {
  if (!DATE.test(date)) return null;
  const d = new Date(`${date}T12:00:00+05:30`);
  if (Number.isNaN(d.getTime())) return null;
  const [y, m, day] = date.split("-").map(Number);
  if (y < 2020 || y > 2100 || m < 1 || m > 12 || day < 1 || day > 31) return null;
  return d.toISOString();
}

const clean = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, max);

const round2 = (n: number) => Math.round(n * 100) / 100;

type Parsed = { data: Omit<InvoiceData, "number" | "linkId">; number: string | null; email: string; sendEmail: boolean };

function parse(body: any): Parsed | string {
  const kind = body?.kind === "receipt" ? "receipt" : body?.kind === "invoice" ? "invoice" : null;
  if (!kind) return "Choose invoice or receipt.";

  const issuedAt = istNoon(String(body?.date ?? ""));
  if (!issuedAt) return "Enter a valid date.";
  let dueDate: string | undefined;
  if (body?.dueDate) {
    const d = istNoon(String(body.dueDate));
    if (!d) return "Enter a valid due date.";
    if (d < issuedAt) return "The due date cannot be before the invoice date.";
    dueDate = d;
  }

  let number: string | null = null;
  if (!body?.autoNumber) {
    number = clean(body?.number, 40);
    if (!DOC_NUMBER_PATTERN.test(number)) return "Use letters, numbers and / - _ . only for the number (up to 40 characters).";
  }

  const name = clean(body?.customer?.name, 120);
  if (!name) return "Enter the client's name.";
  const email = clean(body?.customer?.email, 254).toLowerCase();
  if (email && !EMAIL.test(email)) return "Enter a valid client email, or leave it empty.";
  const phone = clean(body?.customer?.phone, 20).replace(/[^\d+\s-]/g, "");

  const rawItems = Array.isArray(body?.items) ? body.items : [];
  if (rawItems.length < 1 || rawItems.length > 12) return "Add between 1 and 12 line items.";
  const items: InvoiceItem[] = [];
  for (const it of rawItems) {
    const description = clean(it?.description, 200);
    const qty = Number(it?.qty);
    const rate = Number(it?.rate);
    if (!description) return "Every line item needs a description.";
    if (!Number.isFinite(qty) || qty <= 0 || qty > 10000) return `Check the quantity for "${description}".`;
    if (!Number.isFinite(rate) || rate < 0 || rate > 100000000) return `Check the rate for "${description}".`;
    items.push({ description, qty: round2(qty), rate: round2(rate) });
  }
  const total = round2(items.reduce((s, i) => s + i.qty * i.rate, 0));
  if (total <= 0) return "The total must be more than zero.";

  // Payments already received: one row per payment (advance, balance, ...). `paid` is the older single-row form.
  const rawPays: any[] = Array.isArray(body?.payments) ? body.payments : body?.paid ? [body.paid] : [];
  if (rawPays.length > 10) return "Add up to 10 payments.";
  const payments: { id: string; time: string; method: string; amount: number }[] = [];
  for (const p of rawPays) {
    const amount = round2(Number(p?.amount ?? 0) || 0);
    if (amount === 0) continue;
    if (amount < 0) return "Payment amounts cannot be negative.";
    const paidAt = p?.date ? istNoon(String(p.date)) : issuedAt;
    if (!paidAt) return "Enter a valid payment date.";
    payments.push({ id: clean(p?.reference, 60) || "-", time: paidAt, method: clean(p?.method, 60) || "Bank transfer", amount });
  }
  payments.sort((a, b) => a.time.localeCompare(b.time));
  const paidAmount = round2(payments.reduce((t, p) => t + p.amount, 0));
  if (paidAmount > total) return "Payments add up to more than the total.";
  if (kind === "receipt" && paidAmount <= 0) return "A receipt needs the amount received.";

  return {
    number,
    email,
    sendEmail: !!body?.sendEmail,
    data: {
      kind,
      issuedAt,
      dueDate,
      customer: { name, email: email || undefined, phone: phone || undefined },
      description: items[0].description,
      items,
      total,
      paidTotal: paidAmount,
      paidNow: kind === "receipt" ? payments[payments.length - 1]?.amount : undefined,
      payments,
      reference: clean(body?.reference, 60) || undefined,
      notes: clean(body?.notes, 500) || undefined,
      manual: true,
    },
  };
}

/** GET ?kind=invoice&date=YYYY-MM-DD: the next number for that series, plus every document issued so far. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  if (!(await getDb())) return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  const url = new URL(req.url);
  const kind = url.searchParams.get("kind") === "receipt" ? "receipt" : "invoice";
  const at = istNoon(url.searchParams.get("date") || "") || new Date().toISOString();
  const [next, documents] = await Promise.all([peekNextNumber(kind, at), listAllDocuments()]);
  return NextResponse.json({ next, documents });
}

/** POST { action: "preview" | "issue", ...fields } */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  const raw = await req.text();
  if (raw.length > 32_000) return NextResponse.json({ error: "Too much data" }, { status: 413 });
  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = parse(body);
  if (typeof parsed === "string") return NextResponse.json({ error: parsed }, { status: 400 });
  if (!(await getDb())) return NextResponse.json({ error: "Database not connected" }, { status: 503 });

  if (body.action === "preview") {
    const number = parsed.number ?? (await peekNextNumber(parsed.data.kind, parsed.data.issuedAt));
    const pdf = await renderInvoicePdf({ ...parsed.data, number, linkId: "PREVIEW" });
    return new Response(new Blob([pdf as BlobPart], { type: "application/pdf" }), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `inline; filename="preview.pdf"`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  }

  if (body.action !== "issue") return NextResponse.json({ error: "Unknown action" }, { status: 400 });

  let doc;
  try {
    doc = await createManualDocument(parsed.data.kind, parsed.number, parsed.data.issuedAt, parsed.data.paidTotal, (number, linkId) => ({
      ...parsed.data,
      number,
      linkId,
    }));
  } catch (e) {
    if (e instanceof DocumentNumberTaken) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
  if (!doc) return NextResponse.json({ error: "Could not save the document" }, { status: 500 });

  const data = JSON.parse(doc.data) as InvoiceData;
  const label = data.kind === "invoice" ? "Invoice" : "Receipt";
  await track(
    {
      name: data.customer.name,
      email: data.customer.email,
      phone: data.customer.phone,
      source: "invoice",
      stage: data.paidTotal >= data.total ? "Paid" : undefined,
    },
    { type: data.paidTotal > 0 ? "payment" : "note", summary: `${label} ${doc.number} issued for ₹${data.total}`, ref: doc.link_id },
  );

  let emailed = false;
  let emailError: string | undefined;
  if (parsed.sendEmail && parsed.email) {
    try {
      const pdf = await renderInvoicePdf(data);
      const mail = documentEmail({
        name: data.customer.name,
        kind: data.kind,
        number: doc.number,
        total: data.total,
        paidTotal: data.paidTotal,
        dueDate: data.dueDate,
      });
      await sendMail({
        to: parsed.email,
        ...mail,
        attachments: [{ filename: documentFilename(doc), content: pdf, contentType: "application/pdf" }],
      });
      await markDocumentEmailed(doc.id);
      emailed = true;
    } catch (e: any) {
      console.error("Manual invoice email failed:", e?.message);
      emailError = "Saved, but the email could not be sent. Use Resend.";
    }
  }
  return NextResponse.json({ success: true, id: doc.id, number: doc.number, emailed, emailError });
}
