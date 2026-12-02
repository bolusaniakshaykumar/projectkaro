/**
 * Minimal Cashfree Payment Links client (fetch + Web Crypto, so it runs on
 * Cloudflare Workers without the Node SDK).
 *
 * Env: CASHFREE_APP_ID, CASHFREE_SECRET_KEY (secret), CASHFREE_ENV = "sandbox" | "production".
 */
export const CASHFREE_API_VERSION = "2026-01-01";

export type LinkStatus = "ACTIVE" | "PAID" | "PARTIALLY_PAID" | "EXPIRED" | "CANCELLED" | string;

export interface CashfreeLink {
  cf_link_id?: string | number;
  link_id: string;
  link_status: LinkStatus;
  link_url: string;
  link_amount: number;
  link_amount_paid: number;
  link_currency: string;
  link_purpose: string;
  link_created_at?: string;
  link_expiry_time?: string;
  link_partial_payments?: boolean;
  link_minimum_partial_amount?: number | null;
  customer_details?: {
    customer_name?: string;
    customer_email?: string;
    customer_phone?: string;
  };
}

export interface CreateLinkInput {
  linkId: string;
  amount: number;
  purpose: string;
  customer: { name: string; email: string; phone: string };
  partial?: { minimum: number } | null;
  expiryTime?: string | null; // ISO 8601
  /** Cashfree's own SMS and email to the customer (SMS is sent in production only). */
  notifySms: boolean;
  notifyEmail: boolean;
  autoReminders: boolean;
  notifyUrl: string;
  returnUrl: string;
  /** Subset of PAYMENT_METHODS; empty or omitted = all methods. */
  paymentMethods?: string[];
  /** Open the UPI app directly on mobile. */
  upiIntent?: boolean;
  /** Internal key/value notes (Cashfree allows 5 pairs; one is used for "source"). */
  notes?: Record<string, string>;
  /** Ask Cashfree to generate an invoice (needs invoice settings in the Cashfree dashboard). */
  enableInvoice?: boolean;
}

export { PAYMENT_METHODS } from "@/lib/payment-methods";

export function cashfreeMode(): "sandbox" | "production" {
  return process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
}

export function cashfreeConfigured(): boolean {
  return Boolean(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY);
}

function baseUrl(): string {
  return cashfreeMode() === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
}

function normaliseLink(raw: any): CashfreeLink {
  return {
    ...raw,
    link_amount: Number(raw.link_amount ?? 0),
    link_amount_paid: Number(raw.link_amount_paid ?? 0),
    link_minimum_partial_amount:
      raw.link_minimum_partial_amount == null ? null : Number(raw.link_minimum_partial_amount),
  };
}

async function call(path: string, init: RequestInit = {}): Promise<any> {
  if (!cashfreeConfigured()) {
    throw new Error("Cashfree keys are not set (CASHFREE_APP_ID / CASHFREE_SECRET_KEY).");
  }
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      "x-api-version": CASHFREE_API_VERSION,
      "x-client-id": process.env.CASHFREE_APP_ID as string,
      "x-client-secret": process.env.CASHFREE_SECRET_KEY as string,
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    const err = new Error(data?.message || `Cashfree request failed (${res.status})`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function createLink(input: CreateLinkInput): Promise<CashfreeLink> {
  const body: Record<string, unknown> = {
    link_id: input.linkId,
    link_amount: input.amount,
    link_currency: "INR",
    link_purpose: input.purpose,
    customer_details: {
      customer_name: input.customer.name,
      customer_email: input.customer.email,
      customer_phone: input.customer.phone,
    },
    link_notify: { send_sms: input.notifySms, send_email: input.notifyEmail },
    link_auto_reminders: input.autoReminders,
    link_notes: { source: "projectkaro-admin", ...(input.notes || {}) },
    link_meta: {
      notify_url: input.notifyUrl,
      return_url: input.returnUrl,
      ...(input.upiIntent ? { upi_intent: true } : {}),
      ...(input.paymentMethods && input.paymentMethods.length ? { payment_methods: input.paymentMethods.join(",") } : {}),
    },
  };
  if (input.enableInvoice) body.enable_invoice = true;
  if (input.partial) {
    body.link_partial_payments = true;
    body.link_minimum_partial_amount = input.partial.minimum;
  }
  if (input.expiryTime) body.link_expiry_time = input.expiryTime;

  return normaliseLink(
    await call("/links", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "x-idempotency-key": crypto.randomUUID() },
    }),
  );
}

export async function getLink(linkId: string): Promise<CashfreeLink> {
  return normaliseLink(await call(`/links/${encodeURIComponent(linkId)}`));
}

export async function cancelLink(linkId: string): Promise<CashfreeLink> {
  return normaliseLink(await call(`/links/${encodeURIComponent(linkId)}/cancel`, { method: "POST" }));
}

/** x-webhook-signature = base64(HMAC-SHA256(x-webhook-timestamp + rawBody, secretKey)) */
export async function verifyWebhookSignature(
  rawBody: string,
  timestamp: string | null,
  signature: string | null,
): Promise<boolean> {
  const secret = process.env.CASHFREE_SECRET_KEY;
  if (!secret || !timestamp || !signature) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(timestamp + rawBody));
  let binary = "";
  new Uint8Array(mac).forEach((b) => (binary += String.fromCharCode(b)));
  const expected = btoa(binary);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

export const LINK_ID_PATTERN = /^[A-Za-z0-9_-]{1,50}$/;

export function newLinkId(): string {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000); // IST date in the ID
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, "");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rand = crypto.getRandomValues(new Uint8Array(5));
  const tail = Array.from(rand, (n) => alphabet[n % alphabet.length]).join("");
  return `PK-${ymd}-${tail}`;
}

export interface LinkPayment {
  id: string;
  amount: number;
  time: string;
  group?: string;
  method?: any;
}

/** All successful payments made through a link (via its PAID orders). */
export async function getLinkPayments(linkId: string): Promise<LinkPayment[]> {
  // The API only accepts status=ALL (despite docs listing PAID), so filter paid orders here.
  const orders: any[] = await call(`/links/${encodeURIComponent(linkId)}/orders?status=ALL`);
  const out: LinkPayment[] = [];
  for (const o of Array.isArray(orders) ? orders : []) {
    if (o.order_status !== "PAID") continue;
    const pays: any[] = await call(`/orders/${encodeURIComponent(o.order_id)}/payments`);
    for (const p of Array.isArray(pays) ? pays : []) {
      if (p.payment_status !== "SUCCESS") continue;
      out.push({
        id: String(p.cf_payment_id),
        amount: Number(p.payment_amount),
        time: p.payment_completion_time || p.payment_time,
        group: p.payment_group,
        method: p.payment_method,
      });
    }
  }
  return out.sort((a, b) => a.time.localeCompare(b.time));
}
