/** Shared Zoho SMTP sender (no-reply@projectkaro.com) and branded email templates. */
import nodemailer from "nodemailer";

export function getMailConfig() {
  const host = process.env.ZOHO_SMTP_HOST || "smtp.zoho.in";
  const port = Number(process.env.ZOHO_SMTP_PORT || 465);
  const user = process.env.ZOHO_SMTP_USER || process.env.SMTP_FROM_EMAIL || "";
  const pass = process.env.ZOHO_SMTP_PASS || process.env.SMTP_PASSWORD || "";
  const adminRecipients = (process.env.SUBMISSION_EMAIL_RECIPIENTS || "contact@projectkaro.com")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return { host, port, user, pass, adminRecipients };
}

export interface MailAttachment { filename: string; content: Uint8Array; contentType: string }

export async function sendMail(opts: { to: string | string[]; subject: string; html: string; replyTo?: string; attachments?: MailAttachment[] }) {
  const cfg = getMailConfig();
  if (!cfg.user || !cfg.pass) throw new Error("SMTP configuration missing");
  // Cloudflare Workers refuses nodemailer's TCP connection, so send through its socket API first.
  try {
    const { WorkerMailer } = await import("worker-mailer");
    await WorkerMailer.send(
      { host: cfg.host, port: cfg.port, secure: cfg.port === 465, startTls: cfg.port !== 465, credentials: { username: cfg.user, password: cfg.pass }, authType: "plain" },
      {
        from: { name: "ProjectKaro", email: cfg.user },
        to: opts.to,
        reply: opts.replyTo || "contact@projectkaro.com",
        subject: opts.subject,
        html: opts.html,
        attachments: (opts.attachments || []).map((a) => ({ filename: a.filename, content: Buffer.from(a.content).toString("base64"), mimeType: a.contentType })),
      },
    );
    return;
  } catch (err) {
    console.error("worker-mailer failed, trying nodemailer:", String((err as { message?: string })?.message || err));
  }
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: { user: cfg.user, pass: cfg.pass },
  });
  await transporter.sendMail({
    from: `"ProjectKaro" <${cfg.user}>`,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    replyTo: opts.replyTo || "contact@projectkaro.com",
    attachments: (opts.attachments || []).map((a) => ({ filename: a.filename, content: Buffer.from(a.content), contentType: a.contentType })),
  });
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
}

export function formatIST(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
}

const S = {
  page: "font-family: Inter, system-ui, -apple-system, 'Segoe UI', Arial, sans-serif; background:#f5f7fc; color:#10213f; padding:24px 12px;",
  card: "max-width:600px; margin:0 auto; background:#ffffff; padding:32px 28px; border-radius:12px; border:1px solid #dbe3f1; border-top:4px solid #1e56e8;",
  h1: "color:#10213f; font-size:24px; line-height:1.3; margin:0 0 20px;",
  p: "color:#4b5874; font-size:16px; line-height:1.6; margin:0 0 16px;",
  box: "background:#f5f7fc; padding:18px 20px; border-radius:8px; border:1px solid #dbe3f1; margin:20px 0;",
  row: "margin:6px 0; color:#66728c; font-size:15px;",
  hl: "color:#10213f; font-weight:600;",
  btn: "display:inline-block; background:#1e56e8; color:#ffffff; text-decoration:none; font-weight:600; padding:14px 26px; border-radius:8px; font-size:16px;",
  small: "color:#66728c; font-size:13px; line-height:1.6; margin:20px 0 0;",
};

export function emailShell(heading: string, inner: string): string {
  return `<!doctype html><html><body style="margin:0;"><div style="${S.page}"><div style="${S.card}">
    <img src="https://projectkaro.com/logo.png" alt="ProjectKaro" width="120" style="margin-bottom:28px;">
    <h1 style="${S.h1}">${heading}</h1>
    ${inner}
    <p style="${S.p}">Cheers,<br>Team ProjectKaro</p>
    <p style="${S.small}">ProjectKaro · Hyderabad, India · projectkaro.com · contact@projectkaro.com · +91 73969 91624<br>Udyam UDYAM-TS-12-0052800</p>
  </div></div></body></html>`;
}

export const styles = S;

export function paymentRequestEmail(p: {
  name: string;
  amount: number;
  purpose: string;
  url: string;
  linkId: string;
  expiry?: string | null;
  minimumPartial?: number | null;
}) {
  const subject = `Payment request: ${formatINR(p.amount)} | ProjectKaro`;
  const html = emailShell(
    "Payment request",
    `<p style="${S.p}">Hi ${escapeHtml(p.name)},</p>
     <p style="${S.p}">Here is your secure payment link for the work below.</p>
     <div style="${S.box}">
       <p style="${S.row}"><strong>For:</strong> <span style="${S.hl}">${escapeHtml(p.purpose)}</span></p>
       <p style="${S.row}"><strong>Amount:</strong> <span style="${S.hl}">${formatINR(p.amount)}</span></p>
       ${p.minimumPartial ? `<p style="${S.row}"><strong>Minimum first payment:</strong> <span style="${S.hl}">${formatINR(p.minimumPartial)}</span></p>` : ""}
       ${p.expiry ? `<p style="${S.row}"><strong>Pay by:</strong> <span style="${S.hl}">${escapeHtml(formatIST(p.expiry))}</span></p>` : ""}
       <p style="${S.row}"><strong>Reference:</strong> <span style="${S.hl}">${escapeHtml(p.linkId)}</span></p>
     </div>
     <p style="margin:24px 0;"><a href="${escapeHtml(p.url)}" style="${S.btn}">Pay ${formatINR(p.minimumPartial || p.amount)} securely</a></p>
     <p style="${S.p}">UPI, cards and netbanking are accepted. Payments are processed by Cashfree Payments, an RBI-authorised payment aggregator.</p>
     <p style="${S.small}">If the button does not work, open this link: ${escapeHtml(p.url)}</p>`,
  );
  return { subject, html };
}

export function paymentReceiptEmail(p: {
  name: string;
  purpose: string;
  linkId: string;
  paidNow: number;
  totalPaid: number;
  total: number;
  url: string;
  document?: { kind: "invoice" | "receipt"; number: string } | null;
}) {
  const fully = p.totalPaid >= p.total;
  const balance = Math.max(0, p.total - p.totalPaid);
  const subject = fully
    ? `Payment received: ${formatINR(p.totalPaid)} | ProjectKaro`
    : `Part payment received: ${formatINR(p.paidNow)} | ProjectKaro`;
  const html = emailShell(
    fully ? "Payment received ✅" : "Part payment received ✅",
    `<p style="${S.p}">Hi ${escapeHtml(p.name)},</p>
     <p style="${S.p}">Thank you. We have received your payment.</p>
     <div style="${S.box}">
       <p style="${S.row}"><strong>For:</strong> <span style="${S.hl}">${escapeHtml(p.purpose)}</span></p>
       <p style="${S.row}"><strong>Received now:</strong> <span style="${S.hl}">${formatINR(p.paidNow)}</span></p>
       <p style="${S.row}"><strong>Total paid:</strong> <span style="${S.hl}">${formatINR(p.totalPaid)} of ${formatINR(p.total)}</span></p>
       ${fully ? "" : `<p style="${S.row}"><strong>Balance due:</strong> <span style="${S.hl}">${formatINR(balance)}</span></p>`}
       <p style="${S.row}"><strong>Reference:</strong> <span style="${S.hl}">${escapeHtml(p.linkId)}</span></p>
     </div>
     ${fully ? "" : `<p style="${S.p}">You can pay the balance any time from the same link: <a href="${escapeHtml(p.url)}" style="color:#1e56e8;">${escapeHtml(p.url)}</a></p>`}
     ${p.document
       ? `<p style="${S.p}">Your ${p.document.kind === "invoice" ? "invoice" : "payment receipt"} <strong style="color:#10213f;">${escapeHtml(p.document.number)}</strong> is attached as a PDF.</p>`
       : `<p style="${S.p}">Keep this email as your payment confirmation.</p>`}
     <p style="${S.small}">Cashfree Payments also sends its own transaction receipt.</p>`,
  );
  return { subject, html };
}

export function adminPaymentAlert(p: {
  name: string;
  email?: string;
  phone?: string;
  purpose: string;
  linkId: string;
  paidNow: number;
  totalPaid: number;
  total: number;
  status: string;
}) {
  const subject = `💰 ${formatINR(p.paidNow)} received from ${p.name} (${p.linkId})`;
  const html = emailShell(
    "Payment received",
    `<div style="${S.box}">
       <p style="${S.row}"><strong>Client:</strong> <span style="${S.hl}">${escapeHtml(p.name)}</span> ${escapeHtml(p.email || "")} ${escapeHtml(p.phone || "")}</p>
       <p style="${S.row}"><strong>For:</strong> <span style="${S.hl}">${escapeHtml(p.purpose)}</span></p>
       <p style="${S.row}"><strong>Received now:</strong> <span style="${S.hl}">${formatINR(p.paidNow)}</span></p>
       <p style="${S.row}"><strong>Total paid:</strong> <span style="${S.hl}">${formatINR(p.totalPaid)} of ${formatINR(p.total)}</span></p>
       <p style="${S.row}"><strong>Status:</strong> <span style="${S.hl}">${escapeHtml(p.status)}</span></p>
       <p style="${S.row}"><strong>Reference:</strong> <span style="${S.hl}">${escapeHtml(p.linkId)}</span></p>
     </div>
     <p style="${S.p}"><a href="https://projectkaro.com/admin/payments" style="color:#1e56e8;">Open the payments admin</a></p>`,
  );
  return { subject, html };
}

/** Email for an invoice or receipt issued by hand from admin (no payment link involved). */
export function documentEmail(p: {
  name: string;
  kind: "invoice" | "receipt";
  number: string;
  total: number;
  paidTotal: number;
  dueDate?: string | null;
}) {
  const label = p.kind === "invoice" ? "Invoice" : "Payment receipt";
  const balance = Math.max(0, Math.round((p.total - p.paidTotal) * 100) / 100);
  const subject = `${label} ${p.number} | ProjectKaro`;
  const html = emailShell(
    `${label} ${escapeHtml(p.number)}`,
    `<p style="${S.p}">Hi ${escapeHtml(p.name)},</p>
     <p style="${S.p}">Please find your ${p.kind === "invoice" ? "invoice" : "payment receipt"} attached as a PDF.</p>
     <div style="${S.box}">
       <p style="${S.row}"><strong>Number:</strong> <span style="${S.hl}">${escapeHtml(p.number)}</span></p>
       <p style="${S.row}"><strong>Total:</strong> <span style="${S.hl}">${formatINR(p.total)}</span></p>
       ${p.paidTotal > 0 ? `<p style="${S.row}"><strong>Paid:</strong> <span style="${S.hl}">${formatINR(p.paidTotal)}</span></p>` : ""}
       ${balance > 0 ? `<p style="${S.row}"><strong>Balance due:</strong> <span style="${S.hl}">${formatINR(balance)}</span></p>` : ""}
       ${balance > 0 && p.dueDate ? `<p style="${S.row}"><strong>Due by:</strong> <span style="${S.hl}">${escapeHtml(formatIST(p.dueDate).split(",")[0])}</span></p>` : ""}
     </div>
     <p style="${S.p}">If you have any questions about it, just reply to this email.</p>`,
  );
  return { subject, html };
}
