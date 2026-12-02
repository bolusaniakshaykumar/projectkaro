import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/server/session-token";

/**
 * Hard 307 to the login page for admin pages without a valid session.
 * Admin APIs and the panel layout also verify the session themselves,
 * so this is the first of several locks, not the only one.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // CSRF defence in depth (the session cookie is already SameSite=Strict):
  // any state-changing admin API call must come from this site's own pages.
  if (pathname.startsWith("/api/admin/") && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin = request.headers.get("origin");
    const site = request.headers.get("sec-fetch-site");
    const host = request.headers.get("host");
    const sameOrigin = origin ? safeHost(origin) === host : site ? site === "same-origin" || site === "none" : true;
    if (!sameOrigin) return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
  }

  if (pathname === "/admin/login" || pathname === "/api/admin/login" || pathname === "/api/admin/logout") {
    return NextResponse.next();
  }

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

function safeHost(origin: string): string | null {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

export const config = {
  matcher: ["/admin", "/admin/((?!login).*)", "/api/admin/:path*"],
};
