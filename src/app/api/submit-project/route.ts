import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { track } from "@/lib/server/crm";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { escapeHtml } from "@/lib/server/mailer";

/** Form text, trimmed, length-capped, with control characters removed. */
function field(v: FormDataEntryValue | null, max: number, multiline = false): string {
  const str = typeof v === "string" ? v : "";
  const cleaned = multiline ? str.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "") : str.replace(/[\u0000-\u001f\u007f]/g, " ");
  return cleaned.trim().slice(0, max);
}

/** Text echoed back to the address someone typed must not carry links (stops the form being used to send phishing). */
function noLinks(v: string): string {
  return v.replace(/\b(?:https?:\/\/|www\.)\S+/gi, "[link removed]").replace(/\b[\w-]+(?:\.[\w-]+)*\.(?:com|in|net|org|io|xyz|top|info|app|link|ly|me|co)(?:\/\S*)?\b/gi, "[link removed]");
}

/** Real PDF / DOC / DOCX files start with these bytes; anything else is refused. */
function looksLikeDocument(buf: Buffer, ext: string): boolean {
  if (ext === ".pdf") return buf.subarray(0, 5).toString("latin1") === "%PDF-";
  if (ext === ".docx") return buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
  if (ext === ".doc") return buf.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  return false;
}

// Node.js runtime (required for nodemailer)
export const runtime = "nodejs";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];

function getExtension(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i >= 0 ? filename.slice(i).toLowerCase() : "";
}

function validateFile(file: File): string | null {
  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return "Only PDF, DOC, and DOCX files are allowed.";
  }
  if (!ALLOWED_TYPES.includes(file.type) && ![".doc", ".docx"].includes(ext)) {
    return "Invalid file type.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "File size must be 2 MB or less.";
  }
  return null;
}

function validateEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    // Spam guard: 6 enquiries per IP per 10 minutes.
    if (!(await rateLimit(`enquiry:${clientIp(request)}`, 6, 10 * 60))) {
      return NextResponse.json({ error: "Too many submissions. Please try again in a few minutes, or message us on WhatsApp." }, { status: 429 });
    }
    const formData = await request.formData();

    const fullName = field(formData.get("fullName"), 100);
    const email = field(formData.get("email"), 254);
    const phone = field(formData.get("phone"), 24);
    const projectTitle = field(formData.get("projectTitle"), 150);
    const projectType = field(formData.get("projectType"), 80);
    const message = field(formData.get("message"), 4000, true);
    const abstract = formData.get("abstract") as File | null;
    // Source tracking (UTM + referrer + landing page)
    const landingPage = field(formData.get("landingPage"), 300);
    const referrer = field(formData.get("referrer"), 300);
    const utm_source = field(formData.get("utm_source"), 80);
    const utm_medium = field(formData.get("utm_medium"), 80);
    const utm_campaign = field(formData.get("utm_campaign"), 120);
    const utm_term = field(formData.get("utm_term"), 120);
    const utm_content = field(formData.get("utm_content"), 120);
    const sourceLine = [utm_source, utm_medium, utm_campaign, utm_term, utm_content].filter(Boolean).join(" / ") || "direct / organic";
    // WhatsApp quick-chat link for instant follow-up
    const waNumber = phone.replace(/\D/g, "");
    const waLink = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi ${fullName}, this is Team ProjectKaro. We received your project enquiry and will share your detailed quote soon.`)}` : "";

    // Server-side validation
    if (!fullName) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    // Block junk submissions: email pasted into the name field, or a number in it.
    if (fullName.includes("@") || !/[^\W\d_]/.test(fullName)) {
      return NextResponse.json({ error: "Please enter your full name (not an email address)." }, { status: 400 });
    }
    if (!email) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }
    if (!validateEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!phone) {
      return NextResponse.json({ error: "Phone number is required." }, { status: 400 });
    }
    // Block junk submissions: impossible phone numbers (e.g. 12 digits after +91).
    // The client sends "<country-code> <national-number>" (e.g. "+91 7396991624"),
    // so strip the country-code digits before validating the national number.
    const phoneCountry = phone.split(" ")[0] || "";
    let phoneDigits = phone.replace(/\D/g, "");
    if (phoneCountry === "+91" && phoneDigits.startsWith("91")) {
      phoneDigits = phoneDigits.slice(2);
    }
    if (phoneCountry === "+91" && !/^[6-9]\d{9}$/.test(phoneDigits)) {
      return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
    }
    if (!/^\d{7,15}$/.test(phoneDigits)) {
      return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
    }
    // projectTitle and message are OPTIONAL on the client form (only fullName, email,
    // phone, and projectType are required), so the API must not reject empty values.
    let buffer: Buffer | null = null;
    let fileName = "";

    if (abstract && abstract instanceof File && abstract.size > 0) {
      const fileError = validateFile(abstract);
      if (fileError) {
        return NextResponse.json({ error: fileError }, { status: 400 });
      }
      buffer = Buffer.from(await abstract.arrayBuffer());
      const ext = getExtension(abstract.name);
      if (!looksLikeDocument(buffer, ext)) {
        return NextResponse.json({ error: "That file does not look like a real PDF or Word document." }, { status: 400 });
      }
      // Safe attachment name: letters, numbers, dot, dash, underscore and spaces only.
      fileName = (abstract.name || "abstract.pdf").replace(/[^\w .-]/g, "_").replace(/\s+/g, " ").slice(0, 80) || `abstract${ext}`;
    }

    // CRM: every valid enquiry becomes (or updates) a contact, before email sending can fail.
    await track(
      { name: fullName, email, phone: phoneDigits, source: "Quote form", stage: "New" },
      {
        type: "enquiry",
        summary: `Quote request: ${projectType || "project"}${projectTitle ? ` (${projectTitle})` : ""}${message ? `. ${message.slice(0, 300)}` : ""} [${sourceLine}${landingPage ? `, ${landingPage}` : ""}]`,
      },
    );

    // Env config: prefer Zoho-specific vars, fallback to legacy
    const smtpHost = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com";
    const smtpPort = Number(process.env.ZOHO_SMTP_PORT || 465);
    const fromEmail = process.env.ZOHO_SMTP_USER || process.env.SMTP_FROM_EMAIL || "";
    const password = process.env.ZOHO_SMTP_PASS || process.env.SMTP_PASSWORD || "";
    const recipients = process.env.SUBMISSION_EMAIL_RECIPIENTS;

    if (!fromEmail || !password) {
      console.error("Missing SMTP credentials in environment.");
      return NextResponse.json(
        { error: "Email configuration is missing. Please try again later." },
        { status: 500 }
      );
    }

    const toList = recipients
      ? recipients.split(",").map((e) => e.trim()).filter(Boolean)
      : ["contact@projectkaro.com", "akshay@projectkaro.com"];

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // SSL on 465; use STARTTLS for 587
      auth: {
        user: fromEmail,
        pass: password,
      },
    });

    // Verify SMTP connection & credentials for clearer diagnostics
    try {
      await transporter.verify();
    } catch (verifyErr) {
      console.error("SMTP verify failed:", verifyErr);
      return NextResponse.json(
        { error: "Email service is not configured correctly. Please try again later." },
        { status: 500 }
      );
    }

    const adminMailOptions = {
      from: `"ProjectKaro" <${fromEmail}>`,
      to: toList,
      replyTo: email,
      subject: `[ProjectKaro] New project submission: ${projectTitle || "Untitled project"}`,
      text: [
        `New project submission from ProjectKaro website.`,
        `Full Name: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        waLink ? `WhatsApp: ${waLink}` : ``,
        `Project Title: ${projectTitle || "Not specified"}`,
        `Project Type: ${projectType || "Not specified"}`,
        `Source: ${sourceLine}`,
        landingPage ? `Landing page: ${landingPage}` : ``,
        referrer ? `Referrer: ${referrer}` : ``,
        ``,
        `Message / Project Description:`,
        message || "Not provided",
      ].filter(Boolean).join("\n"),
      html: [
        `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0b0b12;padding:24px;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,sans-serif;color:#eaeaf0;">`,
        `<tr><td align="center">`,
        `<table role="presentation" cellpadding="0" cellspacing="0" width="560" style="max-width:560px;background:#121220;border:1px solid #2a2a3b;border-radius:12px;overflow:hidden">`,
        `<tr><td style="padding:24px 24px 12px">`,
        `<img src="https://projectkaro.com/logo.png" alt="ProjectKaro" width="150" style="display:block;margin-bottom:20px;border:0;">`,
        `<h2 style="margin:0 0 6px;font-size:20px;line-height:1.3;color:#ffffff">New project submission</h2>`,
        `<p style="margin:0;color:#b5b6c6;font-size:14px">From ProjectKaro website</p>`,
        `</td></tr>`,
        `<tr><td style="padding:0 24px 16px">`,
        `<div style="background:#181828;border:1px solid #2a2a3b;border-radius:8px;padding:16px">`,
        `<p style="margin:0 0 8px;color:#9fa1b6"><strong>Full Name:</strong> <span style="color:#eaeaf0">${escapeHtml(fullName)}</span></p>`,
        `<p style="margin:0 0 8px;color:#9fa1b6"><strong>Email:</strong> <span style="color:#eaeaf0">${escapeHtml(email)}</span></p>`,
        `<p style="margin:0 0 8px;color:#9fa1b6"><strong>Phone:</strong> <span style="color:#eaeaf0">${escapeHtml(phone)}</span></p>`,
        waLink ? `<p style="margin:0 0 12px"><a href="${escapeHtml(waLink)}" style="display:inline-block;background:#25D366;color:#0b0b12;font-weight:700;font-size:14px;text-decoration:none;padding:10px 18px;border-radius:8px">Chat on WhatsApp now</a></p>` : ``,
        `<p style="margin:0;color:#9fa1b6"><strong>Project Title:</strong> <span style="color:#eaeaf0">${escapeHtml(projectTitle || "Not specified")}</span></p>`,
`<p style="margin:0;color:#9fa1b6"><strong>Project Type:</strong> <span style="color:#eaeaf0">${escapeHtml(projectType || "Not specified")}</span></p>`,
        `<p style="margin:8px 0 0;color:#9fa1b6;font-size:13px"><strong>Source:</strong> <span style="color:#eaeaf0">${escapeHtml(sourceLine)}</span>${landingPage ? ` &nbsp;|&nbsp; <strong>Page:</strong> <span style="color:#eaeaf0">${escapeHtml(landingPage)}</span>` : ``}${referrer ? ` &nbsp;|&nbsp; <strong>Referrer:</strong> <span style="color:#eaeaf0">${escapeHtml(referrer)}</span>` : ``}</p>`,
        `</div>`,
        `</td></tr>`,
        `<tr><td style="padding:0 24px 16px">`,
        `<p style="margin:0;color:#d5d6e6;font-size:15px">Message / Description:</p>`,
        `<pre style="white-space:pre-wrap;background:#181828;border:1px solid #2a2a3b;border-radius:8px;padding:12px;color:#eaeaf0;font-size:14px;line-height:1.5;margin:8px 0 0">${escapeHtml(message || "Not provided")}</pre>`,
        `</td></tr>`,
        buffer ? `<tr><td style="padding:0 24px 24px">
        <p style="margin:0;color:#9fa1b6;font-size:13px">Attachment: ${escapeHtml(fileName)}</p>
        </td></tr>` : "",
        `</table>`,
        `</td></tr>`,
        `</table>`,
      ].join(""),
      attachments: buffer ? [
        {
          filename: fileName,
          content: buffer,
        },
      ] : [],
    };

    // User confirmation email (no attachment)
    const userHtml = [
      `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0b0b12;padding:24px;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,sans-serif;color:#eaeaf0;">`,
      `<tr><td align="center">`,
      `<table role="presentation" cellpadding="0" cellspacing="0" width="560" style="max-width:560px;background:#121220;border:1px solid #2a2a3b;border-radius:12px;overflow:hidden">`,
      `<tr><td style="padding:24px 24px 0">`,
      `<img src="https://projectkaro.com/logo.png" alt="ProjectKaro" width="150" style="display:block;margin-bottom:20px;border:0;">`,
      `<h2 style="margin:0 0 8px;font-size:22px;line-height:1.3;color:#ffffff">Thank you for reaching out</h2>`,
      `<p style="margin:0 0 16px;color:#b5b6c6;font-size:15px">From Team ProjectKaro</p>`,
      `</td></tr>`,
      `<tr><td style="padding:0 24px 16px">`,
      `<p style="margin:0;color:#d5d6e6;font-size:15px;line-height:1.6">We’ve received your project submission and will get back to you with a detailed quote. Below is a summary of what you sent us:</p>`,
      `</td></tr>`,
      `<tr><td style="padding:0 24px 16px">`,
      `<div style="background:#181828;border:1px solid #2a2a3b;border-radius:8px;padding:16px">`,
      `<p style="margin:0 0 8px;color:#9fa1b6"><strong>Full Name:</strong> <span style="color:#eaeaf0">${escapeHtml(noLinks(fullName))}</span></p>`,
      `<p style="margin:0 0 8px;color:#9fa1b6"><strong>Email:</strong> <span style="color:#eaeaf0">${escapeHtml(email)}</span></p>`,
      `<p style="margin:0 0 8px;color:#9fa1b6"><strong>Phone:</strong> <span style="color:#eaeaf0">${escapeHtml(phone)}</span></p>`,
      `<p style="margin:0 8px 0;color:#9fa1b6"><strong>Project Title:</strong> <span style="color:#eaeaf0">${escapeHtml(noLinks(projectTitle) || "Not specified")}</span></p>`,
`<p style="margin:8px 0 0;color:#9fa1b6"><strong>Project Type:</strong> <span style="color:#eaeaf0">${escapeHtml(noLinks(projectType) || "Not specified")}</span></p>`,
      `</div>`,
      `</td></tr>`,
      `<tr><td style="padding:0 24px 16px">`,
      `<p style="margin:0;color:#d5d6e6;font-size:15px">Message / Description:</p>`,
      `<pre style="white-space:pre-wrap;background:#181828;border:1px solid #2a2a3b;border-radius:8px;padding:12px;color:#eaeaf0;font-size:14px;line-height:1.5;margin:8px 0 0">${escapeHtml(noLinks(message) || "Not provided")}</pre>`,
      `</td></tr>`,
      `<tr><td style="padding:0 24px 24px">`,
      `<p style="margin:0;color:#9fa1b6;font-size:14px">If you need to add more details, simply reply to this email or contact us at <a href="mailto:contact@projectkaro.com" style="color:#8d93ff">contact@projectkaro.com</a>.</p>`,
      `</td></tr>`,
      `</table>`,
      `</td></tr>`,
      `</table>`,
    ].join("");

    const userMailOptions = {
      from: `"ProjectKaro" <${fromEmail}>`,
      to: email,
      subject: `Thanks for reaching out, from ProjectKaro`,
      html: userHtml,
    };

    try {
      await transporter.sendMail(adminMailOptions);
      await transporter.sendMail(userMailOptions);
    } catch (sendErr) {
      console.error("SMTP send failed:", sendErr);
      return NextResponse.json(
        { error: "We couldn’t send emails at the moment. Please try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Submit project error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again or contact contact@projectkaro.com." },
      { status: 500 }
    );
  }
}

// Simple SMTP health check to verify env + transport
export async function GET() {
  try {
    const smtpHost = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com";
    const smtpPort = Number(process.env.ZOHO_SMTP_PORT || 465);
    const fromEmail = process.env.ZOHO_SMTP_USER || process.env.SMTP_FROM_EMAIL || "";
    const password = process.env.ZOHO_SMTP_PASS || process.env.SMTP_PASSWORD || "";

    if (!fromEmail || !password) {
      return NextResponse.json({ ok: false, error: "Missing SMTP credentials" }, { status: 500 });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: fromEmail, pass: password },
    });

    await transporter.verify();
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    const message = err?.response || err?.message || "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
