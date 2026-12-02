import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkAdminPassword, createSessionToken, sessionCookieOptions } from "@/lib/server/admin-auth";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let password: unknown;
  try {
    ({ password } = await request.json());
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "ADMIN_PASSWORD is not configured" }, { status: 500 });
  }
  // 8 wrong attempts per IP per 15 minutes, then locked out for the rest of the window.
  const key = `login:${clientIp(request)}`;
  if (!(await rateLimit(key, 8, 15 * 60))) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }
  if (!(await checkAdminPassword(password))) {
    await new Promise((r) => setTimeout(r, 900)); // slow down guessing
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  await resetRateLimit(key);
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, await createSessionToken(), sessionCookieOptions);
  return res;
}
