/** Payment link workflow: sync status from Cashfree, send each receipt exactly once. */
import { SITE_CONFIG } from "@/lib/constants";
import { cashfreeMode, getLink, type CashfreeLink } from "./cashfree";
import { adminPaymentAlert, getMailConfig, paymentReceiptEmail, paymentRequestEmail, sendMail } from "./mailer";
import { claimPaidNotification, getDb, markRequestEmailSent, upsertFromLink } from "./payments-store";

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
    });
    tasks.push(sendMail({ to: email, ...receipt }));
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
  tasks.push(sendMail({ to: getMailConfig().adminRecipients, ...alert }));

  const results = await Promise.allSettled(tasks);
  results.forEach((r) => r.status === "rejected" && console.error("Payment email failed:", r.reason));
  return link;
}
