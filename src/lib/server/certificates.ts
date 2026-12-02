/**
 * Issued certificates (Cloudflare D1, same DB as invoices and the CRM).
 * The full certificate data is stored as JSON so any certificate can be re-opened and re-downloaded exactly as issued.
 */
import { withDb } from "./payments-store";
import { codeFor, pad3, type CertificateData } from "@/components/Certificate/certificate-data";

export interface CertificateRow {
  id: number;
  cert_no: string;
  name: string;
  programme: string;
  created_at: string;
  emailed_at: string | null;
  emailed_to: string | null;
  data: CertificateData;
}

/** Numbers up to this value in a series were issued before this tool existed (the six Oct–Nov 2026 interns). */
const SERIES_FLOOR: Record<string, number> = { "MI-26": 6 };

let ready = false;
async function ensure(db: any) {
  if (ready) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS certificates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cert_no TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        programme TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL,
        emailed_at TEXT,
        emailed_to TEXT
      )`,
    )
    .run();
  ready = true;
}

export class CertificateNumberTaken extends Error {}

export const CERT_NO_PATTERN = /^[A-Za-z0-9][A-Za-z0-9/._-]{0,39}$/;

export async function listCertificates(limit = 300): Promise<CertificateRow[] | null> {
  return withDb(async (db) => {
    await ensure(db);
    const { results } = await db.prepare(`SELECT * FROM certificates ORDER BY id DESC LIMIT ?1`).bind(limit).all();
    return (results as any[]).map((r) => ({ id: r.id, cert_no: r.cert_no, name: r.name, programme: r.programme, created_at: r.created_at, emailed_at: r.emailed_at ?? null, emailed_to: r.emailed_to ?? null, data: JSON.parse(r.data) }));
  });
}

/** Next number in the series for this programme and year (does not reserve it). */
export async function peekNextCertificate(programme: string, issueDate: string) {
  const code = codeFor(programme);
  const yy = /^\d{4}/.test(issueDate) ? issueDate.slice(2, 4) : String(new Date().getUTCFullYear()).slice(2);
  const prefix = `PK-${code}-${yy}-`;
  const last = await withDb(async (db) => {
    await ensure(db);
    const { results } = await db.prepare(`SELECT cert_no FROM certificates WHERE cert_no LIKE ?1`).bind(`${prefix}%`).all();
    let max = SERIES_FLOOR[`${code}-${yy}`] ?? 0;
    for (const r of results as { cert_no: string }[]) {
      const n = parseInt(r.cert_no.slice(prefix.length), 10);
      if (Number.isFinite(n) && n > max) max = n;
    }
    return max;
  });
  const seq = Number(last ?? 0) + 1;
  return { certNo: `${prefix}${pad3(seq)}`, internId: `KARO-${code}-${pad3(seq)}`, seq };
}

export async function createCertificate(data: CertificateData): Promise<CertificateRow | null> {
  return withDb(async (db) => {
    await ensure(db);
    const now = new Date().toISOString();
    try {
      await db
        .prepare(`INSERT INTO certificates (cert_no, name, programme, data, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
        .bind(data.certNo, data.name, data.programme, JSON.stringify(data), now)
        .run();
    } catch (e: any) {
      if (/UNIQUE/i.test(String(e?.message))) throw new CertificateNumberTaken(`Certificate number ${data.certNo} is already issued. Use the next number.`);
      throw e;
    }
    const row = (await db.prepare(`SELECT * FROM certificates WHERE cert_no = ?1`).bind(data.certNo).first()) as any;
    return { id: row.id, cert_no: row.cert_no, name: row.name, programme: row.programme, created_at: row.created_at, emailed_at: null, emailed_to: null, data };
  });
}

export async function getCertificate(certNo: string): Promise<CertificateRow | null> {
  const row = await withDb(async (db) => {
    await ensure(db);
    return (await db.prepare(`SELECT * FROM certificates WHERE cert_no = ?1`).bind(certNo).first()) as any;
  });
  if (!row) return null;
  return { id: row.id, cert_no: row.cert_no, name: row.name, programme: row.programme, created_at: row.created_at, emailed_at: row.emailed_at ?? null, emailed_to: row.emailed_to ?? null, data: JSON.parse(row.data) };
}

export async function markCertificateEmailed(certNo: string, to: string) {
  await withDb(async (db) => {
    await ensure(db);
    await db.prepare(`UPDATE certificates SET emailed_at = ?1, emailed_to = ?2 WHERE cert_no = ?3`).bind(new Date().toISOString(), to, certNo).run();
  });
}
