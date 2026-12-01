import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { cashfreeConfigured, cashfreeMode, createLink, newLinkId } from "@/lib/server/cashfree";
import { getDb, listPayments, upsertFromLink } from "@/lib/server/payments-store";
import { brandedPayUrl, sendRequestEmail, siteUrl } from "@/lib/server/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  const rows = await listPayments();
  return NextResponse.json({
    mode: cashfreeMode(),
    cashfreeConfigured: cashfreeConfigured(),
    databaseConfigured: Boolean(await getDb()),
    payments: (rows || []).map((r) => ({ ...r, branded_url: brandedPayUrl(r.link_id) })),
  });
}

function cleanPhone(raw: unknown): string | null {
  const digits = String(raw ?? "").replace(/\D/g, "");
  const ten = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(ten) ? ten : null;
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = cleanPhone(body.phone);
  const purpose = String(body.purpose ?? "").trim();
  const amount = Math.round(Number(body.amount) * 100) / 100;
  const partial = Boolean(body.partial);
  const minimum = Math.round(Number(body.minimumPartial) * 100) / 100;

  if (!name || name.length > 100) return NextResponse.json({ error: "Enter the client's name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid client email." }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
  if (!purpose || purpose.length > 500) return NextResponse.json({ error: "Describe what the payment is for (max 500 characters)." }, { status: 400 });
  if (!(amount >= 1)) return NextResponse.json({ error: "Amount must be at least ₹1." }, { status: 400 });
  if (partial && !(minimum >= 1 && minimum < amount)) {
    return NextResponse.json({ error: "Minimum first payment must be at least ₹1 and less than the total." }, { status: 400 });
  }

  let expiryTime: string | null = null;
  if (body.expiryDate) {
    // End of the chosen day in IST
    const d = new Date(`${body.expiryDate}T23:59:59+05:30`);
    if (Number.isNaN(d.getTime()) || d.getTime() < Date.now() + 15 * 60 * 1000) {
      return NextResponse.json({ error: "Expiry date must be in the future." }, { status: 400 });
    }
    expiryTime = `${body.expiryDate}T23:59:59+05:30`;
  }

  const linkId = newLinkId();
  try {
    const link = await createLink({
      linkId,
      amount,
      purpose,
      customer: { name, email, phone },
      partial: partial ? { minimum } : null,
      expiryTime,
      cashfreeNotify: body.cashfreeNotify !== false,
      autoReminders: body.autoReminders !== false,
      notifyUrl: `${siteUrl()}/api/payments/webhook`,
      returnUrl: `${siteUrl()}/pay/${linkId}?return=1`,
    });
    await upsertFromLink(link, cashfreeMode());

    let emailSent = false;
    let warning: string | null = null;
    if (body.sendEmail !== false) {
      try {
        await sendRequestEmail(link);
        emailSent = true;
      } catch (e: any) {
        warning = `Link created, but the ProjectKaro email failed: ${e?.message || e}`;
      }
    }

    return NextResponse.json({
      success: true,
      mode: cashfreeMode(),
      linkId: link.link_id,
      brandedUrl: brandedPayUrl(link.link_id),
      cashfreeUrl: link.link_url,
      emailSent,
      warning,
    });
  } catch (e: any) {
    console.error("Create payment link failed:", e);
    return NextResponse.json({ error: e?.message || "Could not create the payment link." }, { status: 502 });
  }
}
