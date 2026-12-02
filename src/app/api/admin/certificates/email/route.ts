import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { getCertificate, markCertificateEmailed } from "@/lib/server/certificates";
import { renderCertificatePdf } from "@/lib/server/certificate-pdf";
import { escapeHtml, sendMail, styles as S } from "@/lib/server/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);

const certificateFileName = (name: string) =>
  `ProjectKaro_Internship_Certificate_${name.trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "") || "Certificate"}.pdf`;

/** POST { certNo, to, subject, message }: emails the saved certificate as a PDF from no-reply@projectkaro.com. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  const raw = await req.text();
  if (raw.length > 12_000) return NextResponse.json({ error: "Too much data" }, { status: 413 });
  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const to = clean(body?.to, 200);
  const subject = clean(body?.subject, 150).replace(/[\r\n]+/g, " ");
  const message = clean(body?.message, 4000);
  if (!EMAIL.test(to)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!subject) return NextResponse.json({ error: "Enter a subject." }, { status: 400 });
  if (!message) return NextResponse.json({ error: "Enter a message." }, { status: 400 });

  const cert = await getCertificate(clean(body?.certNo, 40));
  if (!cert) return NextResponse.json({ error: "Save the certificate first." }, { status: 404 });

  const pdf = await renderCertificatePdf(cert.data);
  const paragraphs = message
    .split(/\n{2,}/)
    .map((p) => `<p style="${S.p}">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const html = `<!doctype html><html><body style="margin:0;"><div style="${S.page}"><div style="${S.card}">
    <img src="https://projectkaro.com/logo.png" alt="ProjectKaro" width="120" style="margin-bottom:28px;">
    ${paragraphs}
    <p style="${S.small}">ProjectKaro · Hyderabad, India · projectkaro.com · contact@projectkaro.com · +91 73969 91624<br>Udyam UDYAM-TS-12-0052800</p>
  </div></div></body></html>`;

  try {
    await sendMail({
      to,
      subject,
      html,
      attachments: [{ filename: certificateFileName(cert.name), content: pdf, contentType: "application/pdf" }],
    });
  } catch (err) {
    const detail = String((err as { message?: string })?.message || err).replace(/\s+/g, " ").slice(0, 200);
    console.error("certificate email failed:", detail);
    return NextResponse.json({ error: `The email could not be sent: ${detail}` }, { status: 502 });
  }
  await markCertificateEmailed(cert.cert_no, to).catch(() => {});
  return NextResponse.json({ ok: true });
}
