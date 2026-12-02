/**
 * Payment records in Cloudflare D1 (binding name: DB).
 *
 * Cashfree is the source of truth for money; D1 keeps the list for the admin
 * page and guarantees each payment email is sent exactly once.
 * If the DB binding is not configured yet, everything still works except the
 * admin list and duplicate-email protection.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { CashfreeLink } from "./cashfree";

export interface PaymentRow {
  link_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  purpose: string;
  amount: number;
  amount_paid: number;
  status: string;
  link_url: string;
  partial: number;
  min_partial: number | null;
  expiry: string | null;
  mode: string;
  created_at: string;
  updated_at: string;
  request_email_sent_at: string | null;
  notified_paid: number;
}

type D1 = {
  prepare: (sql: string) => {
    bind: (...values: unknown[]) => any;
    run: () => Promise<any>;
    all: () => Promise<{ results: any[] }>;
    first: () => Promise<any>;
  };
};

let schemaReady = false;

export async function getDb(): Promise<D1 | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return ((env as any)?.DB as D1) ?? null;
  } catch {
    return null;
  }
}

async function ensureSchema(db: D1) {
  if (schemaReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS payments (
        link_id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL DEFAULT '',
        customer_email TEXT NOT NULL DEFAULT '',
        customer_phone TEXT NOT NULL DEFAULT '',
        purpose TEXT NOT NULL DEFAULT '',
        amount REAL NOT NULL DEFAULT 0,
        amount_paid REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        link_url TEXT NOT NULL DEFAULT '',
        partial INTEGER NOT NULL DEFAULT 0,
        min_partial REAL,
        expiry TEXT,
        mode TEXT NOT NULL DEFAULT 'sandbox',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        request_email_sent_at TEXT,
        notified_paid REAL NOT NULL DEFAULT 0
      )`,
    )
    .run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS counters (series TEXT PRIMARY KEY, last INTEGER NOT NULL DEFAULT 0)`).run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        number TEXT NOT NULL UNIQUE,
        kind TEXT NOT NULL,
        link_id TEXT NOT NULL,
        paid_total REAL NOT NULL,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL,
        emailed_at TEXT,
        UNIQUE (link_id, kind, paid_total)
      )`,
    )
    .run();
  schemaReady = true;
}

export async function withDb<T>(fn: (db: D1) => Promise<T>): Promise<T | null> {
  const db = await getDb();
  if (!db) return null;
  await ensureSchema(db);
  return fn(db);
}

export async function upsertFromLink(link: CashfreeLink, mode: string) {
  const now = new Date().toISOString();
  return withDb((db) =>
    db
      .prepare(
        `INSERT INTO payments (link_id, customer_name, customer_email, customer_phone, purpose, amount, amount_paid,
           status, link_url, partial, min_partial, expiry, mode, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?14)
         ON CONFLICT(link_id) DO UPDATE SET
           amount_paid = excluded.amount_paid, status = excluded.status, link_url = excluded.link_url,
           expiry = excluded.expiry, updated_at = excluded.updated_at`,
      )
      .bind(
        link.link_id,
        link.customer_details?.customer_name || "",
        link.customer_details?.customer_email || "",
        link.customer_details?.customer_phone || "",
        link.link_purpose || "",
        link.link_amount,
        link.link_amount_paid,
        link.link_status,
        link.link_url || "",
        link.link_partial_payments ? 1 : 0,
        link.link_minimum_partial_amount ?? null,
        link.link_expiry_time ?? null,
        mode,
        link.link_created_at || now,
      )
      .run(),
  );
}

export async function listPayments(limit = 200): Promise<PaymentRow[] | null> {
  return withDb(async (db) => {
    const { results } = await db
      .prepare(`SELECT * FROM payments ORDER BY created_at DESC, rowid DESC LIMIT ?1`)
      .bind(limit)
      .all();
    return results as PaymentRow[];
  });
}

export async function getPaymentRow(linkId: string): Promise<PaymentRow | null> {
  const row = await withDb((db) => db.prepare(`SELECT * FROM payments WHERE link_id = ?1`).bind(linkId).first());
  return (row as PaymentRow) ?? null;
}

export async function markRequestEmailSent(linkId: string) {
  return withDb((db) =>
    db
      .prepare(`UPDATE payments SET request_email_sent_at = ?2 WHERE link_id = ?1`)
      .bind(linkId, new Date().toISOString())
      .run(),
  );
}

/**
 * Atomically claims the right to send a receipt for a new paid total.
 * Returns the previously notified amount if this caller won the claim,
 * or null if another request already handled it (or there is no DB).
 */
export async function claimPaidNotification(linkId: string, paidTotal: number): Promise<number | null> {
  const result = await withDb(async (db) => {
    const prev = await db.prepare(`SELECT notified_paid FROM payments WHERE link_id = ?1`).bind(linkId).first();
    const prevPaid = Number(prev?.notified_paid ?? 0);
    if (paidTotal <= prevPaid) return { won: false, prevPaid };
    const res = await db
      .prepare(`UPDATE payments SET notified_paid = ?2 WHERE link_id = ?1 AND notified_paid = ?3`)
      .bind(linkId, paidTotal, prevPaid)
      .run();
    return { won: (res?.meta?.changes ?? 0) === 1, prevPaid };
  });
  if (!result || !result.won) return null;
  return result.prevPaid;
}

export interface DocumentRow {
  id: number;
  number: string;
  kind: "invoice" | "receipt";
  link_id: string;
  paid_total: number;
  data: string;
  created_at: string;
  emailed_at: string | null;
}

/** Indian financial year for a date, e.g. 2026-27 (April to March, IST). */
export function financialYear(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 5.5 * 3600 * 1000);
  const y = d.getUTCFullYear();
  const start = d.getUTCMonth() >= 3 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

/**
 * Returns the document for (link, kind, paid total), creating it with the next number in its series.
 * Invoices: PK/2026-27/0001. Receipts: PK-R/2026-27/0001. Numbers are only taken for confirmed payments.
 */
export async function getOrCreateDocument(
  linkId: string,
  kind: "invoice" | "receipt",
  paidTotal: number,
  issuedAt: string,
  build: (number: string) => object,
): Promise<DocumentRow | null> {
  return withDb(async (db) => {
    const existing = await db
      .prepare(`SELECT * FROM documents WHERE link_id = ?1 AND kind = ?2 AND paid_total = ?3`)
      .bind(linkId, kind, paidTotal)
      .first();
    if (existing) return existing as DocumentRow;
    const fy = financialYear(issuedAt);
    const series = `${kind === "invoice" ? "PK" : "PK-R"}/${fy}`;
    const row = await db
      .prepare(`INSERT INTO counters (series, last) VALUES (?1, 1) ON CONFLICT(series) DO UPDATE SET last = last + 1 RETURNING last`)
      .bind(series)
      .first();
    const number = `${series}/${String(Number(row?.last ?? 1)).padStart(4, "0")}`;
    const data = JSON.stringify(build(number));
    try {
      await db
        .prepare(`INSERT INTO documents (number, kind, link_id, paid_total, data, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
        .bind(number, kind, linkId, paidTotal, data, new Date().toISOString())
        .run();
    } catch {
      // Lost a race for the same payment: use the row the other request created.
    }
    return (await db
      .prepare(`SELECT * FROM documents WHERE link_id = ?1 AND kind = ?2 AND paid_total = ?3`)
      .bind(linkId, kind, paidTotal)
      .first()) as DocumentRow;
  });
}

export async function getDocument(id: number): Promise<DocumentRow | null> {
  const row = await withDb((db) => db.prepare(`SELECT * FROM documents WHERE id = ?1`).bind(id).first());
  return (row as DocumentRow) ?? null;
}

export async function listDocumentsByLink(): Promise<Record<string, Pick<DocumentRow, "id" | "number" | "kind" | "created_at" | "emailed_at">[]>> {
  const rows = await withDb(async (db) => {
    const { results } = await db
      .prepare(`SELECT id, number, kind, link_id, created_at, emailed_at FROM documents ORDER BY id DESC LIMIT 1000`)
      .all();
    return results as any[];
  });
  const map: Record<string, any[]> = {};
  for (const r of rows || []) (map[r.link_id] ||= []).push(r);
  return map;
}

export async function markDocumentEmailed(id: number) {
  return withDb((db) => db.prepare(`UPDATE documents SET emailed_at = ?2 WHERE id = ?1`).bind(id, new Date().toISOString()).run());
}
