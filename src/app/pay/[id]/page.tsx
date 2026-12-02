import type { Metadata } from "next";
import Image from "next/image";
import { CONTACT_INFO } from "@/lib/constants";
import { LINK_ID_PATTERN, type CashfreeLink } from "@/lib/server/cashfree";
import { headers } from "next/headers";
import { loadForPayPage } from "@/lib/server/payments";
import { rateLimit } from "@/lib/server/rate-limit";
import { formatINR, formatIST } from "@/lib/server/mailer";
import styles from "./pay.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Secure payment | ProjectKaro",
  description: "Pay ProjectKaro securely via Cashfree Payments.",
  robots: { index: false, follow: false },
};

function maskEmail(e?: string) {
  if (!e || !e.includes("@")) return "";
  const [u, d] = e.split("@");
  return `${u.slice(0, 1)}•••@${d}`;
}

function maskPhone(p?: string) {
  const d = (p || "").replace(/\D/g, "");
  return d.length >= 4 ? `•••••• ${d.slice(-4)}` : "";
}

export default async function PayPage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ return?: string }> }) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const id = decodeURIComponent(params.id || "");
  let link: CashfreeLink | null = null;
  let failed = false;

  const h = await headers();
  const ip = h.get("cf-connecting-ip") || (h.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const allowed = await rateLimit(`pay:${ip}`, 60, 60); // 60 page loads per minute per IP
  if (allowed && LINK_ID_PATTERN.test(id)) {
    try {
      link = await loadForPayPage(id, searchParams?.return === "1");
    } catch (e: any) {
      failed = e?.status !== 404 && e?.status !== 400;
      console.error("Pay page lookup failed:", id, e?.message);
    }
  }

  const contact = (
    <p className={styles.help}>
      Questions? <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a> · <a href={`tel:${CONTACT_INFO.phone.replace(/\s/g, "")}`}>{CONTACT_INFO.phone}</a>
    </p>
  );

  const shell = (body: React.ReactNode) => (
    <main className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <Image src="/logo.png" alt="ProjectKaro" width={140} height={40} priority style={{ height: "auto" }} />
          <span className={styles.secure}>🔒 Secure payment</span>
        </div>
        {body}
        {contact}
      </div>
    </main>
  );

  if (!link) {
    return shell(
      <>
        <h1 className={styles.title}>{failed ? "We couldn’t load this payment" : "Payment link not found"}</h1>
        <p className={styles.text}>
          {failed ? "Please refresh in a minute. If it keeps happening, contact us." : "Please check the link you received, or contact us for a new one."}
        </p>
      </>,
    );
  }

  const name = link.customer_details?.customer_name || "";
  const paid = link.link_amount_paid;
  const balance = Math.max(0, Math.round((link.link_amount - paid) * 100) / 100);
  const status = link.link_status;
  const payable = status === "ACTIVE" || status === "PARTIALLY_PAID";
  const justReturned = searchParams?.return === "1";

  const details = (
    <dl className={styles.details}>
      <div><dt>For</dt><dd>{link.link_purpose}</dd></div>
      {name && <div><dt>Billed to</dt><dd>{name}{maskPhone(link.customer_details?.customer_phone) && <span className={styles.muted}> · {maskPhone(link.customer_details?.customer_phone)}</span>}</dd></div>}
      <div><dt>Total</dt><dd className={styles.amount}>{formatINR(link.link_amount)}</dd></div>
      {paid > 0 && <div><dt>Paid so far</dt><dd>{formatINR(paid)}</dd></div>}
      {paid > 0 && balance > 0 && <div><dt>Balance</dt><dd className={styles.amount}>{formatINR(balance)}</dd></div>}
      {payable && link.link_expiry_time && <div><dt>Pay by</dt><dd>{formatIST(link.link_expiry_time)}</dd></div>}
      <div><dt>Reference</dt><dd className={styles.mono}>{link.link_id}</dd></div>
    </dl>
  );

  if (status === "PAID") {
    return shell(
      <>
        <div className={styles.success}>✓</div>
        <h1 className={styles.title}>Payment received</h1>
        <p className={styles.text}>
          Thank you{name ? `, ${name}` : ""}. Your invoice has been emailed
          {maskEmail(link.customer_details?.customer_email) ? ` to ${maskEmail(link.customer_details?.customer_email)}` : ""}.
        </p>
        {details}
      </>,
    );
  }

  if (!payable) {
    return shell(
      <>
        <h1 className={styles.title}>This link is {status === "EXPIRED" ? "expired" : "no longer active"}</h1>
        <p className={styles.text}>Please contact us for a new payment link.</p>
        {details}
      </>,
    );
  }

  const minFirst = link.link_partial_payments && paid === 0 ? link.link_minimum_partial_amount : null;

  return shell(
    <>
      {justReturned && (
        <div className={styles.pending}>
          {paid > 0 ? "Part payment received — thank you. You can pay the balance below any time." : "We haven’t received the payment yet. If money left your account, it will update here within a few minutes."}
        </div>
      )}
      <h1 className={styles.title}>Payment request{name ? ` for ${name}` : ""}</h1>
      {details}
      <a className={styles.payBtn} href={link.link_url} rel="noopener">
        Pay {formatINR(balance)} securely
      </a>
      {minFirst ? <p className={styles.note}>You can also pay in parts (minimum {formatINR(minFirst)} first).</p> : null}
      <p className={styles.note}>UPI · Cards · Netbanking — processed by Cashfree Payments, an RBI-authorised payment aggregator. ProjectKaro never sees your card or bank details.</p>
    </>,
  );
}
