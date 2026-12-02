"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import styles from "../../../admin.module.css";

const STAGES = ["New", "Contacted", "Quoted", "Won", "Paid", "Delivered", "Lost"];
type Contact = { id: number; name: string; email: string; phone: string; company: string; source: string; stage: string; follow_up: string | null; notes: string; created_at: string };
type Activity = { id: number; type: string; summary: string; ref: string; created_at: string };
type Payment = { link_id: string; purpose: string; amount: number; amount_paid: number; status: string; created_at: string };

const ist = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
const TYPE_LABEL: Record<string, string> = { enquiry: "Enquiry", email: "Email", link: "Payment link", payment: "Payment", note: "Note", stage: "Stage", followup: "Follow-up", created: "Created" };

export default function ContactPage() {
  const params = useParams<{ id: string }>();
  const [c, setC] = useState<Contact | null>(null);
  const [draft, setDraft] = useState<Contact | null>(null);
  const [acts, setActs] = useState<Activity[]>([]);
  const [pays, setPays] = useState<Payment[]>([]);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/crm/${encodeURIComponent(params.id)}`, { cache: "no-store" });
    if (res.status === 401) { window.location.href = `/admin/login?next=/admin/crm/${params.id}`; return; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(`Error: ${data.error || "Could not load"}`); return; }
    setC(data.contact); setDraft(data.contact); setActs(data.activities || []); setPays(data.payments || []);
  }, [params.id]);

  useEffect(() => { load(); }, [load]);

  const save = async (patch: Partial<Contact>) => {
    setSaving(true); setMsg(null);
    const res = await fetch(`/api/admin/crm/${c!.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setMsg(`Error: ${data.error || "Could not save"}`); return; }
    setMsg("Saved."); load();
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    const res = await fetch(`/api/admin/crm/${c!.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ note }) });
    if (res.ok) { setNote(""); load(); } else setMsg("Error: could not add the note");
  };

  if (!c || !draft) return <p className={styles.empty}>{msg || "Loading…"}</p>;
  const wa = c.phone ? `https://wa.me/${c.phone.length === 10 ? "91" + c.phone : c.phone}?text=${encodeURIComponent(`Hi ${c.name}, this is Akshay from ProjectKaro.`)}` : null;
  const prefill = new URLSearchParams({ name: c.name, email: c.email, phone: c.phone }).toString();
  const changed = ["name", "email", "phone", "company", "notes"].some((k) => (draft as any)[k] !== (c as any)[k]);

  return (
    <>
      <p className={styles.muted} style={{ marginBottom: ".75rem" }}><Link href="/admin/crm" className={styles.contactLink}>Clients</Link> / {c.name || c.email}</p>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.h1}>{c.name || c.email || c.phone}</h1>
          <p className={styles.lead} style={{ margin: 0 }}>{[c.company, c.source && `from ${c.source}`, `added ${ist(c.created_at)}`].filter(Boolean).join(" · ")}</p>
        </div>
        <div className={styles.actions}>
          <Link className={styles.ghost} href={`/admin/payments?${prefill}`}>Create payment link</Link>
          <Link className={styles.ghost} href={`/admin/invoices?${prefill}`}>Create invoice</Link>
          {c.email && <Link className={styles.ghost} href={`/admin/emails?${prefill}`}>Send email</Link>}
          {wa && <a className={styles.ghost} href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        </div>
      </div>
      {msg && <div className={msg.startsWith("Error") ? styles.err : styles.ok} style={{ marginBottom: "1rem" }}>{msg}</div>}

      <div className={styles.crmGrid}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Pipeline</h2>
          <div className={styles.stageRow} role="radiogroup" aria-label="Stage">
            {STAGES.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={c.stage === s} disabled={saving}
                className={`${styles.stageBtn} ${c.stage === s ? styles.stageOn : ""}`} onClick={() => c.stage !== s && save({ stage: s })}>{s}</button>
            ))}
          </div>
          <div className={styles.row} style={{ marginTop: "1.25rem" }}>
            <div className={styles.field}>
              <label htmlFor="fu">Follow-up date</label>
              <input id="fu" type="date" value={draft.follow_up || ""} onChange={(e) => setDraft({ ...draft, follow_up: e.target.value || null })} onBlur={() => draft.follow_up !== c.follow_up && save({ follow_up: draft.follow_up })} />
            </div>
            <div className={styles.field} style={{ justifyContent: "flex-end" }}>
              {c.follow_up && <button type="button" className={styles.ghost} onClick={() => save({ follow_up: null })}>Clear follow-up</button>}
            </div>
          </div>

          <h2 className={styles.cardTitle} style={{ marginTop: "1.75rem" }}>Details</h2>
          <div className={styles.form}>
            <div className={styles.row}>
              <div className={styles.field}><label htmlFor="d-name">Name</label><input id="d-name" value={draft.name} maxLength={100} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></div>
              <div className={styles.field}><label htmlFor="d-company">Business / college</label><input id="d-company" value={draft.company} maxLength={120} onChange={(e) => setDraft({ ...draft, company: e.target.value })} /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label htmlFor="d-email">Email</label><input id="d-email" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></div>
              <div className={styles.field}><label htmlFor="d-phone">Phone</label><input id="d-phone" type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></div>
            </div>
            <div className={styles.field}><label htmlFor="d-notes">Notes (always visible here)</label><textarea id="d-notes" rows={4} maxLength={5000} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></div>
            <button type="button" className={styles.primary} disabled={!changed || saving}
              onClick={() => save({ name: draft.name, email: draft.email, phone: draft.phone, company: draft.company, notes: draft.notes })}>{saving ? "Saving…" : "Save details"}</button>
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Timeline</h2>
          <form className={styles.lookup} onSubmit={addNote}>
            <input placeholder="Add a note, e.g. called, wants a quote for 6 pages" value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} aria-label="New note" />
            <button className={styles.ghost}>Add note</button>
          </form>
          <ol className={styles.timeline}>
            {acts.map((a) => (
              <li key={a.id}>
                <span className={`${styles.tType} ${styles["t_" + a.type] || ""}`}>{TYPE_LABEL[a.type] || a.type}</span>
                <p>{a.summary}</p>
                <span className={styles.muted}>{ist(a.created_at)}{a.ref ? ` · ${a.ref}` : ""}</span>
              </li>
            ))}
          </ol>
          {pays.length > 0 && (
            <>
              <h2 className={styles.cardTitle} style={{ marginTop: "1.5rem" }}>Payment links</h2>
              <ul className={styles.payList}>
                {pays.map((p) => (
                  <li key={p.link_id}><span>{p.purpose}</span><span className={styles.muted}>{p.link_id} · {p.status.replace(/_/g, " ")} · {inr(p.amount_paid)} of {inr(p.amount)}</span></li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </>
  );
}
