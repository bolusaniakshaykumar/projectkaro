import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/server/session-token";

/**
 * Hard 307 to the login page for admin pages without a valid session.
 * Admin APIs and the panel layout also verify the session themselves,
 * so this is the first of several locks, not the only one.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  // If the secret is not visible here, fall back to a presence check; the server re-verifies.
  const valid = secret ? await verifySessionToken(token, secret) : Boolean(token);
  if (valid) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Session expired. Log in again." }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ["/admin", "/admin/((?!login).*)", "/api/admin/((?!login|logout).*)"],
};
