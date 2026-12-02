"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "../../admin.module.css";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

type Payment = {
  link_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  purpose: string;
  amount: number;
  amount_paid: number;
  status: string;
  created_at: string;
  expiry: string | null;
  branded_url: string;
  request_email_sent_at: string | null;
  documents?: { id: number; number: string; kind: "invoice" | "receipt"; emailed_at: string | null }[];
};

type Created = { linkId: string; brandedUrl: string; emailSent: boolean; warning: string | null; amount: number; name: string; phone: string };

const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
const ist = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "";
const statusLabel = (s: string) => s.replace(/_/g, " ");

const ALL_METHODS = PAYMENT_METHODS.map((m) => m.code);
type Note = { key: string; value: string };
const EMPTY = {
  name: "", email: "", phone: "", amount: "", purpose: "",
  partial: false, minimumPartial: "", expiryDate: "",
  sendEmail: true, notifySms: true, notifyEmail: true, autoReminders: true,
  linkId: "", upiIntent: false, enableInvoice: false,
  paymentMethods: ALL_METHODS as string[],
  notes: [] as Note[],
};
type Form = typeof EMPTY;
const slugify = (v: string) => v.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9_-]/g, "").slice(0, 50);

export default function PaymentsAdminPage() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<Payment[]>([]);
  const [meta, setMeta] = useState<{ mode: string; cashfreeConfigured: boolean; databaseConfigured: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);
  const [lookupId, setLookupId] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const handle401 = (res: Response) => {
    if (res.status === 401) window.location.href = "/admin/login?next=/admin/payments";
  };

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/payments", { cache: "no-store" });
    handle401(res);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setList(data.payments || []);
      setMeta({ mode: data.mode, cashfreeConfigured: data.cashfreeConfigured, databaseConfigured: data.databaseConfigured });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Prefill from the Clients page: /admin/payments?name=&email=&phone=
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const name = p.get("name"), email = p.get("email"), phone = p.get("phone");
    if (name || email || phone) setForm((f) => ({ ...f, name: name || f.name, email: email || f.email, phone: phone || f.phone }));
  }, []);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));
  const toggleMethod = (code: string) =>
    setForm((f) => ({
      ...f,
      paymentMethods: f.paymentMethods.includes(code) ? f.paymentMethods.filter((c) => c !== code) : [...f.paymentMethods, code],
    }));
  const setNote = (i: number, part: keyof Note, value: string) =>
    setForm((f) => ({ ...f, notes: f.notes.map((n, j) => (j === i ? { ...n, [part]: value } : n)) }));
  const origin = typeof window !== "undefined" ? window.location.origin : "https://projectkaro.com";

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setCreated(null);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
          minimumPartial: form.partial ? Number(form.minimumPartial) : undefined,
          notes: form.notes.filter((n) => n.key.trim() && n.value.trim()),
        }),
      });
      handle401(res);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not create the link");
      setCreated({ ...data, amount: Number(form.amount), name: form.name, phone: form.phone });
      setForm(EMPTY);
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setNotice("Copy failed. Select the link and copy it manually.");
    }
  };

  const whatsapp = (p: { name: string; phone: string; amount: number; url: string }) => {
    const digits = p.phone.replace(/\D/g, "");
    const to = digits.length === 10 ? `91${digits}` : digits;
    const text = `Hi ${p.name}, here is your secure ProjectKaro payment link for ${inr(p.amount)}: ${p.url}`;
    return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
  };

  const act = async (id: string, action: "refresh" | "cancel" | "resend") => {
    setBusy(`${id}:${action}`);
    setNotice(null);
    try {
      const res =
        action === "refresh"
          ? await fetch(`/api/admin/payments/${encodeURIComponent(id)}`, { cache: "no-store" })
          : await fetch(`/api/admin/payments/${encodeURIComponent(id)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action }),
            });
      handle401(res);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Action failed");
      if (action === "refresh" && !meta?.databaseConfigured && data.link) {
        const l = data.link;
        setNotice(`${l.link_id}: ${statusLabel(l.link_status)}, paid ${inr(l.link_amount_paid)} of ${inr(l.link_amount)}. Link: ${data.brandedUrl}`);
      } else {
        setNotice(action === "resend" ? `Payment request email sent again for ${id}.` : action === "cancel" ? `${id} cancelled.` : `${id} refreshed.`);
      }
      setConfirmCancel(null);
      load();
    } catch (err: any) {
      setNotice(`Error: ${err.message}`);
    } finally {
      setBusy(null);
    }
  };

  const resendDoc = async (id: number, number: string) => {
    setBusy(`doc:${id}`);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/documents/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend" }),
      });
      handle401(res);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not resend");
      setNotice(`${number} emailed to the client again.`);
      load();
    } catch (err: any) {
      setNotice(`Error: ${err.message}`);
    } finally {
      setBusy(null);
    }
  };

  const live = meta?.mode === "production";

  return (
    <>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.h1}>Payments</h1>
          <p className={styles.lead} style={{ margin: 0 }}>Create a payment link, send it, get paid.</p>
        </div>
        {meta && (
          <span className={`${styles.modeBadge} ${live ? styles.modeLive : styles.modeSandbox}`}>
            {live ? "Live payments" : "Sandbox (test money)"}
          </span>
        )}
      </div>

      {meta && !meta.cashfreeConfigured && (
        <div className={styles.warn}>Cashfree keys are not set on the server (CASHFREE_APP_ID, CASHFREE_SECRET_KEY). Links cannot be created yet.</div>
      )}
      {meta && !meta.databaseConfigured && (
        <div className={styles.warn}>The payments database (D1 binding “DB”) is not connected, so this list stays empty and duplicate receipt protection is off. Links still work; use “Look up” below to check one.</div>
      )}

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>New payment link</h2>
        <form onSubmit={create} className={styles.form}>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="name">Client name</label>
              <input id="name" required maxLength={100} value={form.name} onChange={set("name")} />
            </div>
            <div className={styles.field}>
              <label htmlFor="email">Client email</label>
              <input id="email" type="email" required value={form.email} onChange={set("email")} />
            </div>
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="phone">Client mobile</label>
              <input id="phone" type="tel" inputMode="numeric" required placeholder="10-digit Indian mobile" value={form.phone} onChange={set("phone")} />
            </div>
            <div className={styles.field}>
              <label htmlFor="amount">Amount (₹)</label>
              <input id="amount" type="number" inputMode="decimal" min={1} step="0.01" required value={form.amount} onChange={set("amount")} />
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="purpose">What is it for? (the client sees this)</label>
            <textarea id="purpose" rows={2} maxLength={500} required placeholder="e.g. Business website – 50% advance" value={form.purpose} onChange={set("purpose")} />
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="expiry">Link expires on (optional)</label>
              <input id="expiry" type="date" value={form.expiryDate} onChange={set("expiryDate")} />
              <span className={styles.hint}>Leave empty for Cashfree’s default of 30 days.</span>
            </div>
            <div className={styles.field}>
              <span className={styles.label}>Part payments</span>
              <label className={styles.check}>
                <input type="checkbox" checked={form.partial} onChange={set("partial")} /> Allow paying in parts
              </label>
              {form.partial && (
                <input type="number" min={1} step="0.01" required placeholder="Minimum first payment (₹)" value={form.minimumPartial} onChange={set("minimumPartial")} />
              )}
            </div>
          </div>
          <div className={styles.checks}>
            <label className={styles.check}><input type="checkbox" checked={form.sendEmail} onChange={set("sendEmail")} /> Email from no-reply@projectkaro.com</label>
            <label className={styles.check}><input type="checkbox" checked={form.notifyEmail} onChange={set("notifyEmail")} /> Cashfree email</label>
            <label className={styles.check}><input type="checkbox" checked={form.notifySms} onChange={set("notifySms")} /> Cashfree SMS</label>
            <label className={styles.check}><input type="checkbox" checked={form.autoReminders} onChange={set("autoReminders")} /> Cashfree auto-reminders</label>
          </div>

          <details className={styles.advanced}>
            <summary>Advanced options</summary>
            <div className={styles.advancedBody}>
              <div className={styles.field}>
                <label htmlFor="linkId">Custom link name (optional)</label>
                <input id="linkId" placeholder="e.g. rahul-website-advance" maxLength={50} value={form.linkId}
                  onChange={(e) => setForm((f) => ({ ...f, linkId: slugify(e.target.value) }))} />
                <span className={styles.hint}>
                  {origin}/pay/<strong>{form.linkId || "PK-auto-generated"}</strong> · letters, numbers, - and _ only. Cannot be changed later.
                </span>
              </div>

              <fieldset className={styles.fieldset}>
                <legend className={styles.label}>Payment methods the client can use</legend>
                <div className={styles.checks}>
                  {PAYMENT_METHODS.map((m) => (
                    <label key={m.code} className={styles.check}>
                      <input type="checkbox" checked={form.paymentMethods.includes(m.code)} onChange={() => toggleMethod(m.code)} /> {m.label}
                    </label>
                  ))}
                </div>
                <span className={styles.hint}>
                  <button type="button" className={styles.linkBtn} onClick={() => setForm((f) => ({ ...f, paymentMethods: ALL_METHODS }))}>Select all</button>
                  {" · "}
                  <button type="button" className={styles.linkBtn} onClick={() => setForm((f) => ({ ...f, paymentMethods: ["upi"] }))}>UPI only</button>
                  {" · Methods not enabled on your Cashfree account are hidden by Cashfree automatically."}
                </span>
              </fieldset>

              <div className={styles.checks}>
                <label className={styles.check}><input type="checkbox" checked={form.upiIntent} onChange={set("upiIntent")} /> Open the UPI app directly on mobile</label>
                <label className={styles.check}><input type="checkbox" checked={form.enableInvoice} onChange={set("enableInvoice")} /> Cashfree invoice (needs invoice settings in your Cashfree dashboard)</label>
              </div>

              <fieldset className={styles.fieldset}>
                <legend className={styles.label}>Internal notes (stored with the payment in Cashfree, not shown to the client)</legend>
                {form.notes.map((n, i) => (
                  <div key={i} className={styles.noteRow}>
                    <input placeholder="Label, e.g. Project" maxLength={40} value={n.key} onChange={(e) => setNote(i, "key", e.target.value)} />
                    <input placeholder="Value, e.g. Dental clinic site" maxLength={200} value={n.value} onChange={(e) => setNote(i, "value", e.target.value)} />
                    <button type="button" className={styles.ghost} onClick={() => setForm((f) => ({ ...f, notes: f.notes.filter((_, j) => j !== i) }))}>Remove</button>
                  </div>
                ))}
                {form.notes.length < 4 && (
                  <button type="button" className={styles.ghost} onClick={() => setForm((f) => ({ ...f, notes: [...f.notes, { key: "", value: "" }] }))}>Add note</button>
                )}
              </fieldset>
            </div>
          </details>
          <button className={styles.primary} disabled={creating || meta?.cashfreeConfigured === false || form.paymentMethods.length === 0}>
            {creating ? "Creating…" : "Create payment link"}
          </button>
          {error && <div className={styles.err}>{error}</div>}
        </form>

        {created && (
          <div className={styles.ok} style={{ marginTop: "1.25rem" }}>
            <strong>Link {created.linkId} created.</strong> {created.emailSent ? "Payment request email sent." : ""}
            {created.warning && <div style={{ color: "#ffe08a", marginTop: ".5rem" }}>{created.warning}</div>}
            <div className={styles.linkBox}>
              <code>{created.brandedUrl}</code>
              <button type="button" className={styles.ghost} onClick={() => copy(created.brandedUrl)}>{copied === created.brandedUrl ? "Copied ✓" : "Copy"}</button>
              <a className={styles.ghost} href={whatsapp({ name: created.name, phone: created.phone, amount: created.amount, url: created.brandedUrl })} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a className={styles.ghost} href={created.brandedUrl} target="_blank" rel="noopener noreferrer">Open</a>
            </div>
          </div>
        )}
      </section>

      <section className={styles.card}>
        <div className={styles.headerRow}>
          <h2 className={styles.cardTitle} style={{ margin: 0 }}>All payment links</h2>
          <button type="button" className={styles.ghost} onClick={load}>Reload</button>
        </div>
        <form
          className={styles.lookup}
          onSubmit={(e) => {
            e.preventDefault();
            if (lookupId.trim()) act(lookupId.trim(), "refresh");
          }}
        >
          <input placeholder="Look up a link ID, e.g. PK-261201-ABCDE" value={lookupId} onChange={(e) => setLookupId(e.target.value)} />
          <button className={styles.ghost}>Look up</button>
        </form>
        {notice && <div className={notice.startsWith("Error") ? styles.err : styles.ok} style={{ marginBottom: "1rem" }}>{notice}</div>}

        {list.length === 0 ? (
          <p className={styles.empty}>No payment links yet.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr><th>Client</th><th>For</th><th>Amount</th><th>Status</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {list.map((p) => {
                const open = p.status === "ACTIVE" || p.status === "PARTIALLY_PAID";
                return (
                  <tr key={p.link_id}>
                    <td data-label="Client">
                      {p.customer_name}
                      <div className={styles.muted}>{p.customer_email}<br />{p.customer_phone}</div>
                    </td>
                    <td data-label="For">
                      {p.purpose}
                      <div className={styles.muted}>{p.link_id}</div>
                    </td>
                    <td data-label="Amount">
                      {inr(p.amount)}
                      {p.amount_paid > 0 && <div className={styles.muted}>Paid {inr(p.amount_paid)}</div>}
                    </td>
                    <td data-label="Status">
                      <span className={`${styles.status} ${styles["s_" + p.status] || ""}`}>{statusLabel(p.status)}</span>
                      {(p.documents || []).map((d) => (
                        <div key={d.id} className={styles.docLine}>
                          <a href={`/api/admin/documents/${d.id}`} target="_blank" rel="noopener noreferrer">
                            {d.kind === "invoice" ? "Invoice" : "Receipt"} {d.number}
                          </a>
                          <button type="button" className={styles.linkBtn} disabled={!!busy} onClick={() => resendDoc(d.id, d.number)}>
                            {busy === `doc:${d.id}` ? "Sending…" : "Resend"}
                          </button>
                        </div>
                      ))}
                    </td>
                    <td data-label="Created">
                      {ist(p.created_at)}
                      {p.expiry && open && <div className={styles.muted}>Expires {ist(p.expiry)}</div>}
                    </td>
                    <td data-label="Actions">
                      <div className={styles.actions}>
                        <button type="button" className={styles.ghost} onClick={() => copy(p.branded_url)}>{copied === p.branded_url ? "Copied ✓" : "Copy link"}</button>
                        {open && (
                          <a className={styles.ghost} href={whatsapp({ name: p.customer_name, phone: p.customer_phone, amount: p.amount - p.amount_paid, url: p.branded_url })} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                        )}
                        <button type="button" className={styles.ghost} disabled={!!busy} onClick={() => act(p.link_id, "refresh")}>{busy === `${p.link_id}:refresh` ? "…" : "Refresh"}</button>
                        {open && (
                          <button type="button" className={styles.ghost} disabled={!!busy} onClick={() => act(p.link_id, "resend")}>{busy === `${p.link_id}:resend` ? "Sending…" : "Resend email"}</button>
                        )}
                        {open && p.amount_paid === 0 && (confirmCancel === p.link_id ? (
                          <>
                            <button type="button" className={styles.danger} disabled={!!busy} onClick={() => act(p.link_id, "cancel")}>Confirm cancel</button>
                            <button type="button" className={styles.ghost} onClick={() => setConfirmCancel(null)}>Keep</button>
                          </>
                        ) : (
                          <button type="button" className={styles.danger} onClick={() => setConfirmCancel(p.link_id)}>Cancel link</button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
