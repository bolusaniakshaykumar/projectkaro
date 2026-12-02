# Payments (Cashfree Payment Links)

Admin creates a payment link at **/admin/payments**. The client gets a branded link
`https://projectkaro.com/pay/PK-YYMMDD-XXXXX`, plus (optionally) an email from
no-reply@projectkaro.com, Cashfree's SMS + email, and Cashfree auto-reminders.
The client pays on Cashfree's checkout (UPI, cards, netbanking). Cashfree calls
`/api/payments/webhook`; the site verifies the signature, re-reads the link from
Cashfree, updates the database and emails the client a receipt and the team an alert.

## Invoices and receipts

- A part payment gets a **payment receipt** (`PK-R/2026-27/0001`); the payment that completes a link gets the
  **invoice** (`PK/2026-27/0001`) listing every payment. Series reset each financial year (April to March).
- Numbers are taken only after a payment is confirmed and claimed in D1, so webhook retries and page
  refreshes never create duplicates or gaps.
- The A4 PDF (Archivo, locked logo, Udyam number in the footer, no GST content) is attached to the client
  email and the team alert. Admin → Payments shows each document with **open** and **resend**.
- Code: `src/lib/server/invoice-pdf.ts` (layout), `invoice-assets.ts` (fonts + logo, generated),
  `payments.ts` (`issueDocument`), `payments-store.ts` (`documents`, `counters` tables).

## Clients (CRM)

Admin → Clients. Contacts are created automatically from quote-form enquiries, payment links, payments and
admin emails (matched by email, then phone). Stages: New → Contacted → Quoted → Won → Paid → Delivered / Lost.
Automatic updates only move a contact forward and never override Lost or Delivered. Follow-up dates show on
the admin dashboard. Code: `src/lib/server/crm.ts`, `src/app/api/admin/crm/*`, `src/app/admin/(panel)/crm/*`.

## How it fits together

| Piece | Where |
|---|---|
| Admin login (signed HttpOnly cookie, 12 h) | `src/lib/server/admin-auth.ts`, `session-token.ts`, `src/middleware.ts`, `/api/admin/login` |
| Admin pages | `src/app/admin/` (login, dashboard, payments, emails) — `/emailonly` redirects to `/admin/emails` |
| Cashfree client (fetch + Web Crypto, API version 2026-01-01) | `src/lib/server/cashfree.ts` |
| Sync + exactly-once receipts | `src/lib/server/payments.ts`, `payments-store.ts` (Cloudflare D1, binding `DB`, table auto-created) |
| Emails | `src/lib/server/mailer.ts` (Zoho SMTP, same settings as the quote form) |
| Public pay page | `src/app/pay/[id]/` (noindex; client email hidden, phone masked) |
| Webhook | `src/app/api/payments/webhook/route.ts` (set per link via `notify_url`, no dashboard setup needed) |

Cashfree is the source of truth for money. The site never trusts amounts in a webhook payload;
it always re-fetches the link. Receipts are claimed atomically in D1, so webhook retries,
page refreshes and admin refreshes can never send the same receipt twice.

## Environment

| Name | Type | Value |
|---|---|---|
| `CASHFREE_APP_ID` | Secret | App ID (test or live, matching `CASHFREE_ENV`) |
| `CASHFREE_SECRET_KEY` | Secret | Secret key (test or live) — never commit |
| `CASHFREE_ENV` | Var in wrangler.jsonc | `sandbox` or `production` |
| `ADMIN_PASSWORD` | Secret | Already used by the old /emailonly tool |
| `ADMIN_SESSION_SECRET` | Secret, optional | Signs sessions; defaults to ADMIN_PASSWORD |
| `DB` | D1 binding | See go-live step 1 |

## Go-live checklist

1. **Database** — done: D1 `projectkaro-payments` (Asia Pacific), bound as `DB` in `wrangler.jsonc`.
2. **Secrets** (Workers → projectkaro → Settings → Variables and Secrets, type *Secret*):
   `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY` — start with the **test** keys.
3. Push. Test on the live site in sandbox: create a ₹1 link, pay with Net Banking → TEST Bank → SUCCESS,
   confirm the receipt arrives and the admin list shows PAID.
4. **Cashfree activation:** the site needs Terms, Privacy, Refund & Cancellation, Delivery/Shipping and Contact
   pages whose business details match your KYC. Upload the ProjectKaro logo in the Cashfree dashboard so the
   checkout shows it.
5. **Go live:** replace the two secrets with the **production** keys and set `CASHFREE_ENV` to `production`
   in `wrangler.jsonc`. Push. Make one real ₹1 payment to yourself and refund it from the Cashfree dashboard.

## Testing (run before every push that touches payments)

```bash
pip install requests aiosmtpd
bash tests/payments/run.sh        # needs .dev.vars with TEST keys and CASHFREE_ENV=sandbox
```
127 automated checks (payments, invoices, CRM, security): login/session security, validation, create/cancel/resend against the real
Cashfree sandbox, the pay page, forged-webhook rejection, emails. The paid flow (full and part payment,
receipt exactly once, webhook-only trigger) needs a sandbox payment in a browser:
open the link's Cashfree URL → Net Banking → TEST Bank → OTP 111000 → SUCCESS.

## Invoices issued by hand (/admin/invoices)

- Type (invoice or receipt), date (defaults to today) and number. Auto number takes the next one in the series for that date's financial year (PK/2026-27/0001, receipts PK-R/2026-27/0001); untick it to type any unused number. A typed number in the PK series moves the counter past it, so auto numbers never clash.
- Up to 12 line items, optional amount paid (method, UTR, payment date), due date, reference and notes. Status on the PDF: PAID, PART PAID or PAYMENT DUE.
- Preview PDF never uses up a number. Issue saves it for good, downloads it, and can email it from no-reply@.
- Every document, from payment links or issued by hand, is listed on the same page with View, Download and Email/Resend. PDFs are rebuilt from the saved data, so they can be downloaded again at any time.
