import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { STAGES, listContacts, logActivity, normEmail, normPhone, upsertContact, type Stage } from "@/lib/server/crm";
import { getDb } from "@/lib/server/payments-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });

export async function GET(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  if (!(await getDb())) return NextResponse.json({ error: "Database not connected." }, { status: 503 });
  const u = new URL(req.url);
  const data = await listContacts({
    q: (u.searchParams.get("q") || "").slice(0, 100),
    stage: u.searchParams.get("stage") || undefined,
    due: u.searchParams.get("due") === "1",
  });
  return NextResponse.json({ ...data, stages: STAGES });
}

/** Add a contact by hand. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim();
  const email = normEmail(body.email);
  const phone = normPhone(body.phone);
  if (!name) return NextResponse.json({ error: "Enter a name." }, { status: 400 });
  if (!email && !phone) return NextResponse.json({ error: "Enter an email or a phone number." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  if (phone && !/^\d{7,15}$/.test(phone)) return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  const stage = (STAGES as readonly string[]).includes(body.stage) ? (body.stage as Stage) : "New";
  const c = await upsertContact({ name, email, phone, company: body.company, source: String(body.source || "Added manually").slice(0, 60), stage });
  if (!c) return NextResponse.json({ error: "Database not connected." }, { status: 503 });
  if (body.note) await logActivity(c.id, "note", String(body.note).slice(0, 2000));
  return NextResponse.json({ success: true, id: c.id });
}
