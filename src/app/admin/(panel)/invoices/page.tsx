"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "../../admin.module.css";

type Doc = {
  id: number;
  number: string;
  kind: "invoice" | "receipt";
  link_id: string;
  manual: boolean;
  issuedAt: string;
  client: string;
  email: string;
  total: number;
  paidTotal: number;
  emailed_at: string | null;
};
type Item = { description: string; qty: string; rate: string };

const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
const istDay = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" }) : "");
const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const METHODS = ["Bank transfer", "UPI", "Cash", "Cheque", "Card", "Cashfree payment link"];

const blank = () => ({
  kind: "invoice" as "invoice" | "receipt",
  autoNumber: true,
  number: "",
  date: todayIST(),
  dueDate: "",
  name: "",
  email: "",
  phone: "",
  items: [{ description: "", qty: "1", rate: "" }] as Item[],
  paidAmount: "",
  paidMethod: "Bank transfer",
  paidReference: "",
  paidDate: "",
  reference: "",
  notes: "",
  sendEmail: true,
});
type Form = ReturnType<typeof blank>;

export default function InvoicesAdminPage() {
  const [form, setForm] = useState<Form>(blank);
  const [next, setNext] = useState("");
  const [docs, setDocs] = useState<Doc[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const handle401 = (res: Response) => {
    if (res.status === 401) window.location.href = "/admin/login?next=/admin/invoices";
  };

  const load = useCallback(async (kind: string, date: string) => {
    const res = await fetch(`/api/admin/invoices?kind=${kind}&date=${encodeURIComponent(date)}`, { cache: "no-store" });
    handle401(res);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error || "Could not load invoices");
    setNext(data.next || "");
    setDocs(data.documents || []);
  }, []);

  useEffect(() => {
    load(form.kind, form.date);
  }, [form.kind, form.date, load]);

  // Prefill from a client page: /admin/invoices?name=..&email=..&phone=..
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const name = q.get("name"), email = q.get("email"), phone = q.get("phone");
    if (name || email || phone) setForm((f) => ({ ...f, name: name || "", email: email || "", phone: phone || "" }));
  }, []);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const t = e.target as HTMLInputElement;
    setForm((f) => ({ ...f, [k]: t.type === "checkbox" ? t.checked : t.value }));
  };
  const setItem = (i: number, k: keyof Item, v: string) =>
    setForm((f) => ({ ...f, items: f.items.map((it, j) => (j === i ? { ...it, [k]: v } : it)) }));

  const total = useMemo(
    () => Math.round(form.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0) * 100) / 100,
    [form.items],
  );
  const paid = Number(form.paidAmount) || 0;
  const balance = Math.max(0, Math.round((total - paid) * 100) / 100);

  const payload = (action: "preview" | "issue") => ({
    action,
    kind: form.kind,
    autoNumber: form.autoNumber,
    number: form.number,
    date: form.date,
    dueDate: form.kind === "invoice" && balance > 0 ? form.dueDate || undefined : undefined,
    customer: { name: form.name, email: form.email, phone: form.phone },
    items: form.items.map((it) => ({ description: it.description, qty: Number(it.qty), rate: Number(it.rate) })),
    paid: { amount: paid, method: form.paidMethod, reference: form.paidReference, date: form.paidDate || undefined },
    reference: form.reference,
    notes: form.notes,
    sendEmail: form.sendEmail && !!form.email,
  });

  const preview = async () => {
    setError(null);
    setBusy("preview");
    const win = window.open("", "_blank");
    try {
      const res = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload("preview")),
      });
      handle401(res);
      if (!res.ok) {
        win?.close();
        const d = await res.json().catch(() => ({}));
        return setError(d.error || "Could not build the preview");
      }
      const url = URL.createObjectURL(await res.blob());
      if (win) win.location.href = url;
      else window.location.href = url;
    } finally {
      setBusy(null);
    }
  };

  const issue = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy("issue");
    try {
      const res = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload("issue")),
      });
      handle401(res);
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return setError(d.error || "Could not issue the document");
      setNotice(
        `${form.kind === "invoice" ? "Invoice" : "Receipt"} ${d.number} issued.` +
          (d.emailed ? ` Emailed to ${form.email}.` : d.emailError ? ` ${d.emailError}` : ""),
      );
      window.open(`/api/admin/documents/${d.id}?download=1`, "_blank");
      setForm((f) => ({ ...blank(), kind: f.kind, date: f.date }));
      load(form.kind, form.date);
    } finally {
      setBusy(null);
    }
  };

  const resend = async (doc: Doc) => {
    setBusy(`resend-${doc.id}`);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch(`/api/admin/documents/${doc.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "resend" }),
      });
      handle401(res);
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return setError(d.error || "Could not resend");
      setNotice(`${doc.number} emailed to ${doc.email}.`);
      load(form.kind, form.date);
    } finally {
      setBusy(null);
    }
  };

  const shown = docs.filter((d) => {
    const q = filter.trim().toLowerCase();
    return !q || d.number.toLowerCase().includes(q) || d.client.toLowerCase().includes(q) || d.email.toLowerCase().includes(q);
  });

  return (
    <>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.h1}>Invoices</h1>
          <p className={styles.lead} style={{ margin: 0 }}>
            Issue an invoice or receipt by hand, download it, or email it. Payment-link invoices appear here automatically.
          </p>
        </div>
      </div>

      {error && <div className={styles.err} role="alert">{error}</div>}
      {notice && <div className={styles.ok} role="status">{notice}</div>}

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>New document</h2>
        <form onSubmit={issue} className={styles.form}>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="kind">Type</label>
              <select id="kind" value={form.kind} onChange={set("kind")}>
                <option value="invoice">Invoice</option>
                <option value="receipt">Payment receipt</option>
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="date">Date</label>
              <input id="date" type="date" required value={form.date} onChange={set("date")} />
              <span className={styles.hint}>Defaults to today. The financial year in the number follows this date.</span>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="number">{form.kind === "invoice" ? "Invoice" : "Receipt"} number</label>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={form.autoNumber}
                onChange={(e) => setForm((f) => ({ ...f, autoNumber: e.target.checked, number: e.target.checked ? "" : f.number || next }))}
              />{" "}
              Auto number{next && form.autoNumber ? `: next is ${next}` : ""}
            </label>
            {!form.autoNumber && (
              <input
                id="number"
                required
                maxLength={40}
                placeholder={next || "PK/2026-27/0001"}
                value={form.number}
                onChange={(e) => setForm((f) => ({ ...f, number: e.target.value.replace(/[^A-Za-z0-9/._-]/g, "") }))}
              />
            )}
            {!form.autoNumber && <span className={styles.hint}>Must be unused. If you type a number in the PK series ahead of the counter, auto numbering continues after it.</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="iname">Client name</label>
              <input id="iname" required maxLength={120} value={form.name} onChange={set("name")} />
            </div>
            <div className={styles.field}>
              <label htmlFor="iemail">Client email (optional)</label>
              <input id="iemail" type="email" maxLength={254} value={form.email} onChange={set("email")} />
            </div>
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="iphone">Client phone (optional)</label>
              <input id="iphone" type="tel" maxLength={20} value={form.phone} onChange={set("phone")} />
            </div>
            <div className={styles.field}>
              <label htmlFor="iref">Reference (optional)</label>
              <input id="iref" maxLength={60} placeholder="e.g. PO number or project code" value={form.reference} onChange={set("reference")} />
            </div>
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>Line items</legend>
            {form.items.map((it, i) => (
              <div key={i} className={styles.itemRow}>
                <input aria-label={`Item ${i + 1} description`} placeholder="Description, e.g. Business website (5 pages)" maxLength={200} required value={it.description} onChange={(e) => setItem(i, "description", e.target.value)} />
                <input aria-label={`Item ${i + 1} quantity`} type="number" min={0.01} step="0.01" required value={it.qty} onChange={(e) => setItem(i, "qty", e.target.value)} />
                <input aria-label={`Item ${i + 1} rate in rupees`} type="number" min={0} step="0.01" required placeholder="Rate (₹)" value={it.rate} onChange={(e) => setItem(i, "rate", e.target.value)} />
                <span className={styles.itemAmount}>{inr((Number(it.qty) || 0) * (Number(it.rate) || 0))}</span>
                {form.items.length > 1 ? (
                  <button type="button" className={styles.ghost} onClick={() => setForm((f) => ({ ...f, items: f.items.filter((_, j) => j !== i) }))}>Remove</button>
                ) : <span />}
              </div>
            ))}
            {form.items.length < 12 && (
              <button type="button" className={styles.ghost} onClick={() => setForm((f) => ({ ...f, items: [...f.items, { description: "", qty: "1", rate: "" }] }))}>
                Add line item
              </button>
            )}
            <p className={styles.totalLine}>Total <strong>{inr(total)}</strong></p>
          </fieldset>

          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>Payment received {form.kind === "invoice" ? "(leave 0 if unpaid)" : ""}</legend>
            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="paid">Amount paid (₹)</label>
                <input id="paid" type="number" min={0} max={total || undefined} step="0.01" required={form.kind === "receipt"} value={form.paidAmount} onChange={set("paidAmount")} placeholder="0" />
                <span className={styles.hint}>
                  {paid >= total && total > 0 ? "Marked PAID." : paid > 0 ? `Marked PART PAID. Balance ${inr(balance)}.` : "Marked PAYMENT DUE."}
                </span>
              </div>
              {paid > 0 && (
                <div className={styles.field}>
                  <label htmlFor="pmethod">Method</label>
                  <select id="pmethod" value={form.paidMethod} onChange={set("paidMethod")}>
                    {METHODS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
              )}
            </div>
            {paid > 0 && (
              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="pref">Transaction ID / UTR (optional)</label>
                  <input id="pref" maxLength={60} value={form.paidReference} onChange={set("paidReference")} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="pdate">Payment date</label>
                  <input id="pdate" type="date" value={form.paidDate || form.date} onChange={set("paidDate")} />
                </div>
              </div>
            )}
            {form.kind === "invoice" && balance > 0 && total > 0 && (
              <div className={styles.field}>
                <label htmlFor="due">Due date (optional)</label>
                <input id="due" type="date" min={form.date} value={form.dueDate} onChange={set("dueDate")} />
              </div>
            )}
          </fieldset>

          <div className={styles.field}>
            <label htmlFor="inotes">Notes on the document (optional)</label>
            <textarea id="inotes" rows={2} maxLength={500} placeholder="e.g. Bank details, scope notes, thank-you line" value={form.notes} onChange={set("notes")} />
          </div>

          <label className={styles.check}>
            <input type="checkbox" checked={form.sendEmail} disabled={!form.email} onChange={set("sendEmail")} /> Email the PDF to the client from no-reply@projectkaro.com
          </label>

          <div className={styles.actions}>
            <button type="button" className={styles.ghost} onClick={preview} disabled={!!busy}>
              {busy === "preview" ? "Building…" : "Preview PDF"}
            </button>
            <button type="submit" className={styles.primary} disabled={!!busy}>
              {busy === "issue" ? "Issuing…" : `Issue ${form.kind === "invoice" ? "invoice" : "receipt"} and download`}
            </button>
          </div>
          <p className={styles.hint}>Preview does not use up a number. Issuing saves it for good, so check the preview first.</p>
        </form>
      </section>

      <section className={styles.card}>
        <div className={styles.headerRow}>
          <h2 className={styles.cardTitle}>All invoices and receipts</h2>
          <div className={styles.lookup} style={{ margin: 0, minWidth: 260 }}>
            <input placeholder="Search number, client or email" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Search documents" />
          </div>
        </div>
        {shown.length === 0 ? (
          <p className={styles.empty}>No documents yet.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr><th>Number</th><th>Client</th><th>Amount</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shown.map((d) => (
                <tr key={d.id}>
                  <td data-label="Number">
                    {d.number}
                    <div className={styles.muted}>{d.kind === "invoice" ? "Invoice" : "Receipt"} · {d.manual ? "issued by hand" : "from payment link"}</div>
                  </td>
                  <td data-label="Client">
                    {d.client}
                    <div className={styles.muted}>{d.email}</div>
                  </td>
                  <td data-label="Amount">
                    {inr(d.total)}
                    <div className={styles.muted}>{d.paidTotal >= d.total ? "Paid" : d.paidTotal > 0 ? `Paid ${inr(d.paidTotal)}` : "Due"}</div>
                  </td>
                  <td data-label="Date">
                    {istDay(d.issuedAt)}
                    {d.emailed_at && <div className={styles.muted}>Emailed {istDay(d.emailed_at)}</div>}
                  </td>
                  <td data-label="Actions">
                    <a className={styles.linkBtn} href={`/api/admin/documents/${d.id}`} target="_blank" rel="noopener">View</a>{" "}
                    <a className={styles.linkBtn} href={`/api/admin/documents/${d.id}?download=1`}>Download</a>{" "}
                    {d.email && (
                      <button type="button" className={styles.linkBtn} disabled={!!busy} onClick={() => resend(d)}>
                        {busy === `resend-${d.id}` ? "Sending…" : d.emailed_at ? "Resend" : "Email"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
