import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { getContact, logActivity, updateContact } from "@/lib/server/crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };
const unauthorized = () => NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
const idOf = (p: { id: string }) => {
  const id = Number(p.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export async function GET(_req: Request, ctx: Ctx) {
  const params = await ctx.params;
  if (!(await isAdmin())) return unauthorized();
  const id = idOf(params);
  if (!id) return NextResponse.json({ error: "Invalid contact" }, { status: 400 });
  const data = await getContact(id);
  if (!data) return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  return NextResponse.json(data);
}

/** Edit fields, stage, follow-up date, notes. */
export async function PATCH(req: Request, ctx: Ctx) {
  const params = await ctx.params;
  if (!(await isAdmin())) return unauthorized();
  const id = idOf(params);
  if (!id) return NextResponse.json({ error: "Invalid contact" }, { status: 400 });
  const body = await req.json().catch(() => ({}));
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email))) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  const allowed = ["name", "email", "phone", "company", "stage", "follow_up", "notes"] as const;
  const patch: Record<string, string | null> = {};
  for (const k of allowed) if (k in body) patch[k] = body[k] === null ? null : String(body[k]);
  const c = await updateContact(id, patch as any);
  if (!c) return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  return NextResponse.json({ success: true, contact: c });
}

/** { note } adds a note to the timeline. */
export async function POST(req: Request, ctx: Ctx) {
  const params = await ctx.params;
  if (!(await isAdmin())) return unauthorized();
  const id = idOf(params);
  if (!id) return NextResponse.json({ error: "Invalid contact" }, { status: 400 });
  const { note } = await req.json().catch(() => ({ note: "" }));
  const text = String(note ?? "").trim();
  if (!text) return NextResponse.json({ error: "Write a note first." }, { status: 400 });
  const exists = await getContact(id);
  if (!exists) return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  await logActivity(id, "note", text.slice(0, 2000));
  return NextResponse.json({ success: true });
}
