import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { cancelLink, cashfreeMode, getLink, LINK_ID_PATTERN } from "@/lib/server/cashfree";
import { upsertFromLink } from "@/lib/server/payments-store";
import { brandedPayUrl, sendRequestEmail, syncLink } from "@/lib/server/payments";
import { track } from "@/lib/server/crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

function guard(id: string) {
  return LINK_ID_PATTERN.test(id) ? null : NextResponse.json({ error: "Invalid link ID" }, { status: 400 });
}

/** Refresh one link's status from Cashfree (also sends any missed receipt). */
export async function GET(_req: Request, ctx: Ctx) {
  const params = await ctx.params;
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  const bad = guard(params.id);
  if (bad) return bad;
  try {
    const link = await syncLink(params.id, "admin");
    return NextResponse.json({ link, brandedUrl: brandedPayUrl(link.link_id) });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Lookup failed" }, { status: e?.status === 404 ? 404 : 502 });
  }
}

/** Actions: { action: "cancel" | "resend" } */
export async function POST(request: Request, ctx: Ctx) {
  const params = await ctx.params;
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  const bad = guard(params.id);
  if (bad) return bad;
  const { action } = await request.json().catch(() => ({ action: null }));
  try {
    if (action === "cancel") {
      const link = await cancelLink(params.id);
      await upsertFromLink(link, cashfreeMode());
      await track(
        { name: link.customer_details?.customer_name, email: link.customer_details?.customer_email, phone: link.customer_details?.customer_phone, source: "Payment link" },
        { type: "link", summary: `Payment link cancelled (₹${link.link_amount.toLocaleString("en-IN")})`, ref: link.link_id },
      );
      return NextResponse.json({ success: true, link });
    }
    if (action === "resend") {
      const link = await getLink(params.id);
      if (link.link_status !== "ACTIVE" && link.link_status !== "PARTIALLY_PAID") {
        return NextResponse.json({ error: `This link is ${link.link_status}; nothing to resend.` }, { status: 400 });
      }
      await sendRequestEmail(link);
      await track(
        { name: link.customer_details?.customer_name, email: link.customer_details?.customer_email, phone: link.customer_details?.customer_phone, source: "Payment link" },
        { type: "email", summary: "Payment request email sent again", ref: link.link_id },
      );
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Action failed" }, { status: 502 });
  }
}
