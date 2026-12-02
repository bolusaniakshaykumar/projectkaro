/**
 * Lightweight CRM on the same D1 database (binding DB).
 * Contacts are created automatically from quote-form enquiries, payment links, payments and admin emails.
 * Every CRM write is best-effort: a CRM failure never blocks the action that triggered it.
 */
import { withDb } from "./payments-store";

export const STAGES = ["New", "Contacted", "Quoted", "Won", "Paid", "Delivered", "Lost"] as const;
export type Stage = (typeof STAGES)[number];

export interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  stage: Stage;
  follow_up: string | null; // YYYY-MM-DD (IST)
  notes: string;
  created_at: string;
  updated_at: string;
  last_activity_at: string;
}

export interface Activity {
  id: number;
  contact_id: number;
  type: "enquiry" | "email" | "link" | "payment" | "note" | "stage" | "followup" | "created";
  summary: string;
  ref: string;
  created_at: string;
}

let crmReady = false;
async function ensureCrm(db: any) {
  if (crmReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        company TEXT NOT NULL DEFAULT '',
        source TEXT NOT NULL DEFAULT '',
        stage TEXT NOT NULL DEFAULT 'New',
        follow_up TEXT,
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        last_activity_at TEXT NOT NULL
      )`,
    )
    .run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS contacts_email ON contacts(email)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS contacts_phone ON contacts(phone)`).run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contact_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        summary TEXT NOT NULL,
        ref TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      )`,
    )
    .run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS activities_contact ON activities(contact_id, id)`).run();
  crmReady = true;
}

const now = () => new Date().toISOString();
export const normEmail = (e?: string | null) => String(e ?? "").trim().toLowerCase().slice(0, 200);
export function normPhone(p?: string | null): string {
  const d = String(p ?? "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) return d.slice(2);
  return d.slice(-15);
}
const clip = (s: unknown, n: number) => String(s ?? "").trim().slice(0, n);

/** Stage moves only forward automatically (a manual stage set by you is never pulled back). */
function forward(current: Stage, next: Stage): Stage {
  if (current === "Lost" || current === "Delivered") return current;
  return STAGES.indexOf(next) > STAGES.indexOf(current) ? next : current;
}

/** Find by email, then phone; create if missing. Fills blank fields, never overwrites what you typed. */
export async function upsertContact(input: {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  source: string;
  stage?: Stage;
}): Promise<Contact | null> {
  const email = normEmail(input.email);
  const phone = normPhone(input.phone);
  if (!email && !phone) return null;
  return withDb(async (db) => {
    await ensureCrm(db);
    let c: Contact | null = null;
    if (email) c = (await db.prepare(`SELECT * FROM contacts WHERE email = ?1 ORDER BY id LIMIT 1`).bind(email).first()) as Contact | null;
    if (!c && phone) c = (await db.prepare(`SELECT * FROM contacts WHERE phone = ?1 ORDER BY id LIMIT 1`).bind(phone).first()) as Contact | null;
    const t = now();
    if (!c) {
      const stage = input.stage ?? "New";
      const res = await db
        .prepare(
          `INSERT INTO contacts (name, email, phone, company, source, stage, created_at, updated_at, last_activity_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7, ?7) RETURNING *`,
        )
        .bind(clip(input.name, 100), email, phone, clip(input.company, 120), clip(input.source, 60), stage, t)
        .first();
      c = res as Contact;
      await db.prepare(`INSERT INTO activities (contact_id, type, summary, created_at) VALUES (?1, 'created', ?2, ?3)`)
        .bind(c.id, `Contact added from ${clip(input.source, 60)}`, t).run();
      return c;
    }
    const stage = input.stage ? forward(c.stage, input.stage) : c.stage;
    await db
      .prepare(
        `UPDATE contacts SET name = CASE WHEN name = '' THEN ?2 ELSE name END,
           email = CASE WHEN email = '' THEN ?3 ELSE email END,
           phone = CASE WHEN phone = '' THEN ?4 ELSE phone END,
           company = CASE WHEN company = '' THEN ?5 ELSE company END,
           stage = ?6, updated_at = ?7 WHERE id = ?1`,
      )
      .bind(c.id, clip(input.name, 100), email, phone, clip(input.company, 120), stage, t)
      .run();
    if (stage !== c.stage) {
      await db.prepare(`INSERT INTO activities (contact_id, type, summary, created_at) VALUES (?1, 'stage', ?2, ?3)`)
        .bind(c.id, `Stage moved to ${stage}`, t).run();
    }
    return { ...c, stage };
  });
}

export async function logActivity(contactId: number, type: Activity["type"], summary: string, ref = "") {
  return withDb(async (db) => {
    await ensureCrm(db);
    const t = now();
    await db.prepare(`INSERT INTO activities (contact_id, type, summary, ref, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
      .bind(contactId, type, clip(summary, 500), clip(ref, 120), t).run();
    await db.prepare(`UPDATE contacts SET last_activity_at = ?2 WHERE id = ?1`).bind(contactId, t).run();
  });
}

/** One call for the automatic hooks: upsert + activity, swallowing any error. */
export async function track(
  who: { name?: string; email?: string; phone?: string; source: string; stage?: Stage },
  activity: { type: Activity["type"]; summary: string; ref?: string },
) {
  try {
    const c = await upsertContact(who);
    if (c) await logActivity(c.id, activity.type, activity.summary, activity.ref);
  } catch (e) {
    console.error("CRM tracking failed (ignored):", e);
  }
}

export async function listContacts(opts: { q?: string; stage?: string; due?: boolean; limit?: number }) {
  return withDb(async (db) => {
    await ensureCrm(db);
    const where: string[] = [];
    const args: unknown[] = [];
    if (opts.q) {
      args.push(`%${opts.q.toLowerCase().replace(/[%_]/g, "")}%`);
      where.push(`(lower(name) LIKE ?${args.length} OR email LIKE ?${args.length} OR phone LIKE ?${args.length} OR lower(company) LIKE ?${args.length})`);
    }
    if (opts.stage && (STAGES as readonly string[]).includes(opts.stage)) {
      args.push(opts.stage);
      where.push(`stage = ?${args.length}`);
    }
    if (opts.due) {
      args.push(todayIST());
      where.push(`follow_up IS NOT NULL AND follow_up <= ?${args.length} AND stage NOT IN ('Lost','Delivered')`);
    }
    args.push(Math.min(Math.max(opts.limit ?? 300, 1), 1000));
    const sql = `SELECT * FROM contacts ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY ${opts.due ? "follow_up ASC," : ""} last_activity_at DESC LIMIT ?${args.length}`;
    const { results } = await db.prepare(sql).bind(...args).all();
    const counts = (await db.prepare(`SELECT stage, COUNT(*) AS n FROM contacts GROUP BY stage`).all()).results as { stage: string; n: number }[];
    const dueCount = (await db
      .prepare(`SELECT COUNT(*) AS n FROM contacts WHERE follow_up IS NOT NULL AND follow_up <= ?1 AND stage NOT IN ('Lost','Delivered')`)
      .bind(todayIST())
      .first()) as { n: number };
    return { contacts: results as Contact[], counts, due: Number(dueCount?.n ?? 0) };
  });
}

export async function getContact(id: number) {
  return withDb(async (db) => {
    await ensureCrm(db);
    const contact = (await db.prepare(`SELECT * FROM contacts WHERE id = ?1`).bind(id).first()) as Contact | null;
    if (!contact) return null;
    const { results } = await db
      .prepare(`SELECT * FROM activities WHERE contact_id = ?1 ORDER BY id DESC LIMIT 300`)
      .bind(id)
      .all();
    const payments = contact.email || contact.phone
      ? ((await db
          .prepare(`SELECT link_id, purpose, amount, amount_paid, status, created_at FROM payments
                    WHERE (customer_email != '' AND lower(customer_email) = ?1) OR (customer_phone != '' AND customer_phone = ?2)
                    ORDER BY created_at DESC LIMIT 50`)
          .bind(contact.email, contact.phone)
          .all()
          .catch(() => ({ results: [] }))) as any).results
      : [];
    return { contact, activities: results as Activity[], payments };
  });
}

export async function updateContact(
  id: number,
  patch: Partial<Pick<Contact, "name" | "email" | "phone" | "company" | "stage" | "follow_up" | "notes">>,
) {
  return withDb(async (db) => {
    await ensureCrm(db);
    const before = (await db.prepare(`SELECT * FROM contacts WHERE id = ?1`).bind(id).first()) as Contact | null;
    if (!before) return null;
    const next = {
      name: patch.name !== undefined ? clip(patch.name, 100) : before.name,
      email: patch.email !== undefined ? normEmail(patch.email) : before.email,
      phone: patch.phone !== undefined ? normPhone(patch.phone) : before.phone,
      company: patch.company !== undefined ? clip(patch.company, 120) : before.company,
      stage: patch.stage !== undefined && (STAGES as readonly string[]).includes(patch.stage) ? patch.stage : before.stage,
      follow_up: patch.follow_up !== undefined ? (patch.follow_up && /^\d{4}-\d{2}-\d{2}$/.test(patch.follow_up) ? patch.follow_up : null) : before.follow_up,
      notes: patch.notes !== undefined ? clip(patch.notes, 5000) : before.notes,
    };
    const t = now();
    await db
      .prepare(`UPDATE contacts SET name=?2, email=?3, phone=?4, company=?5, stage=?6, follow_up=?7, notes=?8, updated_at=?9 WHERE id=?1`)
      .bind(id, next.name, next.email, next.phone, next.company, next.stage, next.follow_up, next.notes, t)
      .run();
    if (next.stage !== before.stage) await logActivity(id, "stage", `Stage changed: ${before.stage} → ${next.stage}`);
    if (next.follow_up !== before.follow_up)
      await logActivity(id, "followup", next.follow_up ? `Follow-up set for ${next.follow_up}` : "Follow-up cleared");
    return { ...before, ...next };
  });
}

export function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}
