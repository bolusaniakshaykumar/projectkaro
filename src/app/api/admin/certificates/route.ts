import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/admin-auth";
import { getDb } from "@/lib/server/payments-store";
import { listContacts } from "@/lib/server/crm";
import { CERT_NO_PATTERN, CertificateNumberTaken, createCertificate, listCertificates, peekNextCertificate } from "@/lib/server/certificates";
import type { CertificateData } from "@/components/Certificate/certificate-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const clean = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
const validDate = (s: string) => DATE.test(s) && !Number.isNaN(new Date(`${s}T12:00:00Z`).getTime()) && +s.slice(0, 4) >= 2020 && +s.slice(0, 4) <= 2100;

function parse(body: any): CertificateData | string {
  const d: CertificateData = {
    name: clean(body?.name, 80),
    certNo: clean(body?.certNo, 40),
    internId: clean(body?.internId, 30),
    programme: clean(body?.programme, 40),
    role: clean(body?.role, 60),
    termStart: String(body?.termStart ?? ""),
    termEnd: String(body?.termEnd ?? ""),
    mode: clean(body?.mode, 20),
    focus: clean(body?.focus, 220),
    issueDate: String(body?.issueDate ?? ""),
    cohort: clean(body?.cohort, 20),
    distinction: !!body?.distinction,
    bodyOverride: clean(body?.bodyOverride, 600),
  };
  if (!d.name) return "Enter the person's name.";
  if (!d.programme) return "Enter the programme name (for example Marketing Internship).";
  if (!d.role) return "Enter the role.";
  if (!CERT_NO_PATTERN.test(d.certNo)) return "Use letters, numbers and / - _ . only for the certificate number.";
  if (d.internId && !CERT_NO_PATTERN.test(d.internId)) return "Use letters, numbers and / - _ . only for the intern ID.";
  if (!validDate(d.termStart) || !validDate(d.termEnd)) return "Enter valid start and end dates.";
  if (d.termEnd < d.termStart) return "The end date cannot be before the start date.";
  if (!validDate(d.issueDate)) return "Enter a valid issue date.";
  return d;
}

/** GET ?programme=..&date=YYYY-MM-DD: next number, issued certificates, and clients to pick a name from. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  if (!(await getDb())) return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  const url = new URL(req.url);
  const programme = clean(url.searchParams.get("programme"), 40) || "Marketing Internship";
  const date = url.searchParams.get("date") || "";
  const [next, certificates, crm] = await Promise.all([
    peekNextCertificate(programme, validDate(date) ? date : new Date().toISOString().slice(0, 10)),
    listCertificates(),
    listContacts({ limit: 500 }).catch(() => null),
  ]);
  const people = (crm?.contacts ?? []).filter((c) => c.name).map((c) => ({ name: c.name, email: c.email }));
  return NextResponse.json({ next, certificates: certificates ?? [], people });
}

/** POST { ...CertificateData }: records the certificate so it can be re-downloaded and numbers never repeat. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  const raw = await req.text();
  if (raw.length > 8_000) return NextResponse.json({ error: "Too much data" }, { status: 413 });
  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = parse(body);
  if (typeof parsed === "string") return NextResponse.json({ error: parsed }, { status: 400 });
  if (!(await getDb())) return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  try {
    const row = await createCertificate(parsed);
    if (!row) return NextResponse.json({ error: "Could not save the certificate" }, { status: 500 });
    return NextResponse.json({ certificate: row });
  } catch (e) {
    if (e instanceof CertificateNumberTaken) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
}
