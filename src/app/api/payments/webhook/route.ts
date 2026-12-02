import { NextResponse } from "next/server";
import { LINK_ID_PATTERN, verifyWebhookSignature } from "@/lib/server/cashfree";
import { syncLink } from "@/lib/server/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Cashfree Payment Link webhook (set per link via link_meta.notify_url).
 * Verifies the signature on the raw body, then re-reads the link from
 * Cashfree rather than trusting the payload's amounts.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 64 * 1024) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  // Reject stale or future-dated deliveries (Cashfree retries fall well inside 3 days).
  const ts = Number(request.headers.get("x-webhook-timestamp"));
  if (!ts || Math.abs(Date.now() - ts) > 3 * 24 * 3600 * 1000) {
    return NextResponse.json({ error: "Stale or invalid timestamp" }, { status: 401 });
  }
  const ok = await verifyWebhookSignature(
    raw,
    request.headers.get("x-webhook-timestamp"),
    request.headers.get("x-webhook-signature"),
  );
  if (!ok) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });

  let payload: any;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }
  if (payload?.type !== "PAYMENT_LINK_EVENT") return NextResponse.json({ ignored: true });

  const linkId = String(payload?.data?.link_id ?? "");
  if (!LINK_ID_PATTERN.test(linkId)) return NextResponse.json({ ignored: true });

  try {
    await syncLink(linkId, "webhook");
    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("Webhook sync failed:", e);
    // Non-2xx makes Cashfree retry later; the email claim keeps retries from double-sending.
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
