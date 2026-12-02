# Security review — 2 Dec 2026

Scope: the whole site plus the new admin, payments, invoices and CRM. Every fix below is covered by
`tests/payments/e2e.py` (127 checks, run with `bash tests/payments/run.sh`).

## Fixed

| Risk | What an attacker could do | Fix |
|---|---|---|
| Outdated Next.js 14.2.35 (end of life, 1 critical + many high advisories) | Several DoS/SSRF/cache-poisoning paths; most did not apply to this site, but 14.x gets no more patches | Upgraded to **Next.js 15.5.29**, React 19, @opennextjs/cloudflare 1.20.19 |
| nodemailer 6 (high: address-parser DoS, header injection) | Crafted email addresses in the quote form could hang the worker | Upgraded to **nodemailer 10.6.2**; email length capped at 254 |
| No security headers on any page | Clickjacking of the admin or pay pages; MIME sniffing; leaking pay-link URLs via Referer | HSTS, nosniff, Referrer-Policy, Permissions-Policy, `frame-ancestors`; admin/pay/API: `DENY`, `no-store`, `noindex`, `no-referrer` |
| Admin password guessing | Unlimited parallel guesses | **8 wrong attempts per IP per 15 min**, then 429 (existing sessions keep working) |
| Cross-site requests (CSRF) | A malicious site making a logged-in admin create links or edit clients | Cookie is `SameSite=Strict` **and** middleware rejects cross-origin writes to `/api/admin/*` |
| HTML injection in admin custom emails | Script/markup injected into emails sent from no-reply@ | Title and body are escaped; CR/LF stripped from subjects |
| Quote-form spam | Flooding your inbox and the CRM | **6 enquiries per IP per 10 min** |
| Pay-page abuse | Hammering `/pay/<random>` to exhaust the Cashfree API rate limit | Unknown IDs never reach Cashfree; finished links served from the database; live links refresh at most every 20 s; 60 views/min per IP |
| Webhook replay / oversized payloads | Replaying old signed events, memory pressure | Signature verified on the raw body (existing), plus **3-day freshness window** and **64 KB cap**; handler re-reads Cashfree, never trusts payload amounts |
| Remote SVG image source (`cdn.simpleicons.org`, unused) | Attack surface for image-optimiser bugs | Removed; `dangerouslyAllowSVG: false` |
| Intermittent **Error 1102** (CPU limit) on the live site | Visitors and Google saw Cloudflare error pages | Pre-rendered pages served from static assets (`x-opennext-cache: HIT`), no rendering per request |

## Already sound (verified)

- Secrets never reach the browser (secret values found in 0 client files).
- All database queries use bound parameters (no SQL injection).
- Session cookie: HttpOnly, Secure, SameSite=Strict, HMAC-signed, 12 h; tampered/forged cookies rejected; changing `ADMIN_PASSWORD` logs everyone out.
- Invoice PDFs are admin-only (login required); clients receive theirs by email, never via a public URL.
- Webhook signatures checked against a published Cashfree test vector.

## Your actions

1. Use a **long, unique `ADMIN_PASSWORD`** (16+ characters). It is the only key to the admin.
2. Optional, free: put **Cloudflare Access** (email one-time code) in front of `/admin*`.
3. Custom pay-link names are guessable by design. Anyone who guesses one sees the client's first name,
   the purpose and the amount (email and phone are masked). Use the auto IDs for sensitive work.

## Remaining (low, build-time only)

`npm audit` still lists `nanoid`, `postcss` and `source-map-js` inside Next's own build tooling.
They run only at build time on Cloudflare's builder with your own source code, not on visitors' requests.
They clear when Next ships updated internals.
