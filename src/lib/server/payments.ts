/** Payment link workflow: sync status from Cashfree, send each receipt exactly once. */
import { SITE_CONFIG } from "@/lib/constants";
import { cashfreeMode, getLink, getLinkPayments, type CashfreeLink } from "./cashfree";
import { paymentMethodLabel, renderInvoicePdf, type InvoiceData } from "./invoice-pdf";
import { track } from "./crm";
import { adminPaymentAlert, getMailConfig, paymentReceiptEmail, paymentRequestEmail, sendMail } from "./mailer";
import { claimPaidNotification, getDb, getOrCreateDocument, getPaymentRow, markDocumentEmailed, markRequestEmailSent, upsertFromLink, type DocumentRow } from "./payments-store";

export function siteUrl(): string {
  return (process.env.PUBLIC_SITE_URL || SITE_CONFIG.url).replace(/\/$/, "");
}

export function brandedPayUrl(linkId: string): string {
  return `${siteUrl()}/pay/${encodeURIComponent(linkId)}`;
}

export async function sendRequestEmail(link: CashfreeLink): Promise<void> {
  const to = link.customer_details?.customer_email;
  if (!to) throw new Error("This payment has no client email.");
  const { subject, html } = paymentRequestEmail({
    name: link.customer_details?.customer_name || "there",
    amount: link.link_amount,
    purpose: link.link_purpose,
    url: brandedPayUrl(link.link_id),
    linkId: link.link_id,
    expiry: link.link_expiry_time,
    minimumPartial: link.link_partial_payments ? link.link_minimum_partial_amount : null,
  });
  await sendMail({ to, subject, html });
  await markRequestEmailSent(link.link_id);
}

/**
 * Fetches the link from Cashfree, saves it, and sends the client receipt plus
 * the admin alert when the paid total has gone up since the last email.
 * With no database, receipts are sent only from the signed webhook for fully paid links.
 */
export async function syncLink(linkId: string, source: "webhook" | "page" | "admin"): Promise<CashfreeLink> {
  const link = await getLink(linkId);
  await upsertFromLink(link, cashfreeMode());

  const paid = link.link_amount_paid;
  if (paid <= 0 || !["PAID", "PARTIALLY_PAID"].includes(link.link_status)) return link;

  let prevPaid: number | null;
  if (await getDb()) {
    prevPaid = await claimPaidNotification(link.link_id, paid);
  } else {
    prevPaid = source === "webhook" && link.link_status === "PAID" ? 0 : null;
  }
  if (prevPaid === null) return link;

  const name = link.customer_details?.customer_name || "there";
  const email = link.customer_details?.customer_email;
  const paidNow = Math.round((paid - prevPaid) * 100) / 100;

  // Receipt for a part payment; the payment that completes the link gets the invoice.
  let doc: DocumentRow | null = null;
  let pdf: Uint8Array | null = null;
  try {
    const kind: "invoice" | "receipt" = link.link_status === "PAID" || paid >= link.link_amount ? "invoice" : "receipt";
    doc = await issueDocument(link, kind, paid, paidNow);
    if (doc) pdf = await renderInvoicePdf(JSON.parse(doc.data) as InvoiceData);
  } catch (e) {
    console.error("Invoice/receipt generation failed (emails still go out):", e);
  }
  await track(
    {
      name: link.customer_details?.customer_name,
      email,
      phone: link.customer_details?.customer_phone,
      source: "Payment",
      stage: paid >= link.link_amount ? "Paid" : "Won",
    },
    {
      type: "payment",
      summary: `Received ₹${paidNow.toLocaleString("en-IN")} (₹${paid.toLocaleString("en-IN")} of ₹${link.link_amount.toLocaleString("en-IN")} paid)${doc ? `, ${doc.kind} ${doc.number}` : ""}`,
      ref: link.link_id,
    },
  );
  const attachments = doc && pdf ? [{ filename: documentFilename(doc), content: pdf, contentType: "application/pdf" }] : [];

  const tasks: Promise<unknown>[] = [];
  if (email) {
    const receipt = paymentReceiptEmail({
      name,
      purpose: link.link_purpose,
      linkId: link.link_id,
      paidNow,
      totalPaid: paid,
      total: link.link_amount,
      url: brandedPayUrl(link.link_id),
      document: doc ? { kind: doc.kind, number: doc.number } : null,
    });
    tasks.push(sendMail({ to: email, ...receipt, attachments }).then(() => doc && markDocumentEmailed(doc.id)));
  }
  const alert = adminPaymentAlert({
    name,
    email,
    phone: link.customer_details?.customer_phone,
    purpose: link.link_purpose,
    linkId: link.link_id,
    paidNow,
    totalPaid: paid,
    total: link.link_amount,
    status: link.link_status,
  });
  tasks.push(sendMail({ to: getMailConfig().adminRecipients, ...alert, attachments }));

  const results = await Promise.allSettled(tasks);
  results.forEach((r) => r.status === "rejected" && console.error("Payment email failed:", r.reason));
  return link;
}

export function documentFilename(doc: { kind: string; number: string }): string {
  return `ProjectKaro-${doc.kind === "invoice" ? "Invoice" : "Receipt"}-${doc.number.replace(/\//g, "-")}.pdf`;
}

/** Creates (or returns) the numbered invoice/receipt for a confirmed paid total, with real transaction details. */
export async function issueDocument(link: CashfreeLink, kind: "invoice" | "receipt", paidTotal: number, paidNow: number) {
  const payments = await getLinkPayments(link.link_id).catch((e) => {
    console.error("Could not load payment details for invoice:", link.link_id, e?.message);
    return [];
  });
  const issuedAt = new Date().toISOString();
  return getOrCreateDocument(link.link_id, kind, paidTotal, issuedAt, (number) => {
    const data: InvoiceData = {
      kind,
      number,
      issuedAt,
      linkId: link.link_id,
      customer: {
        name: link.customer_details?.customer_name || "Client",
        email: link.customer_details?.customer_email,
        phone: link.customer_details?.customer_phone,
      },
      description: link.link_purpose,
      total: link.link_amount,
      paidTotal,
      paidNow: kind === "receipt" ? paidNow : undefined,
      payments: payments.map((p) => ({ id: p.id, time: p.time, amount: p.amount, method: paymentMethodLabel(p.group, p.method) })),
    };
    return data;
  });
}

const FINAL = new Set(["PAID", "CANCELLED", "EXPIRED"]);

/**
 * Pay-page lookup that cannot be used to hammer Cashfree:
 * unknown IDs never reach Cashfree, finished links are served from the database,
 * and live links refresh from Cashfree at most every 20 seconds.
 */
export async function loadForPayPage(linkId: string, justPaid = false): Promise<CashfreeLink | null> {
  if (!(await getDb())) return syncLink(linkId, "page");
  const row = await getPaymentRow(linkId);
  if (!row) return null;
  const fresh = Date.now() - new Date(row.updated_at).getTime() < 20_000;
  const settled = FINAL.has(row.status) && row.notified_paid >= row.amount_paid;
  if (settled || (fresh && !justPaid)) {
    return {
      link_id: row.link_id,
      link_status: row.status,
      link_url: row.link_url,
      link_amount: row.amount,
      link_amount_paid: row.amount_paid,
      link_currency: "INR",
      link_purpose: row.purpose,
      link_expiry_time: row.expiry ?? undefined,
      link_partial_payments: !!row.partial,
      link_minimum_partial_amount: row.min_partial,
      customer_details: { customer_name: row.customer_name, customer_email: row.customer_email, customer_phone: row.customer_phone },
    };
  }
  return syncLink(linkId, "page");
}
