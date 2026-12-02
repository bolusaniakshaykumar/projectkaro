/**
 * Fixed-window rate limiter on D1. Fails open if the database is unavailable
 * (availability over strictness), but every real deployment has DB bound.
 */
import { withDb } from "./payments-store";

let ready = false;

export function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-real-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown"
  ).slice(0, 64);
}

/** Returns true if this hit is allowed. `limit` hits per `windowSec` per key. */
export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const res = await withDb(async (db) => {
    if (!ready) {
      await db.prepare(`CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, window_start INTEGER NOT NULL, n INTEGER NOT NULL)`).run();
      ready = true;
    }
    const now = Math.floor(Date.now() / 1000);
    const start = now - (now % windowSec);
    const row = await db
      .prepare(
        `INSERT INTO rate_limits (k, window_start, n) VALUES (?1, ?2, 1)
         ON CONFLICT(k) DO UPDATE SET n = CASE WHEN window_start = ?2 THEN n + 1 ELSE 1 END, window_start = ?2
         RETURNING n`,
      )
      .bind(key, start)
      .first();
    return Number(row?.n ?? 0) <= limit;
  }).catch(() => null);
  return res ?? true;
}

/** Clears a key, e.g. after a successful login. */
export async function resetRateLimit(key: string) {
  await withDb((db) => db.prepare(`DELETE FROM rate_limits WHERE k = ?1`).bind(key).run()).catch(() => null);
}
