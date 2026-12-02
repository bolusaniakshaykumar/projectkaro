/**
 * Admin session auth.
 *
 * Login checks ADMIN_PASSWORD once, then issues a signed, HttpOnly cookie
 * (valid 12 hours). Middleware, every admin page and every admin API check
 * that cookie on the server. Changing ADMIN_PASSWORD (or ADMIN_SESSION_SECRET)
 * logs every session out.
 */
import { cookies } from "next/headers";
import { ADMIN_COOKIE, SESSION_SECONDS, hmac, safeEqual, signSessionToken, verifySessionToken as verify } from "./session-token";

export { ADMIN_COOKIE, SESSION_SECONDS, safeEqual };

function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

export async function checkAdminPassword(input: unknown): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof input !== "string" || !input) return false;
  // Compare fixed-length digests so timing does not leak the password length.
  const [a, b] = await Promise.all([hmac("pk-pw", input), hmac("pk-pw", expected)]);
  return safeEqual(a, b);
}

export async function createSessionToken(): Promise<string> {
  return signSessionToken(sessionSecret());
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  return verify(token, sessionSecret());
}

/** For server components and route handlers. */
export async function isAdmin(): Promise<boolean> {
  return verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_SECONDS,
};
