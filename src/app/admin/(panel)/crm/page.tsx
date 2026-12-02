"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import styles from "../../admin.module.css";

type Contact = {
  id: number; name: string; email: string; phone: string; company: string; source: string;
  stage: string; follow_up: string | null; last_activity_at: string; created_at: string;
};

const ist = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const today = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

export default function CrmPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [stages, setStages] = useState<string[]>([]);
  const [due, setDue] = useState(0);
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("");
  const [onlyDue, setOnlyDue] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", note: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (stage) p.set("stage", stage);
    if (onlyDue) p.set("due", "1");
    const res = await fetch(`/api/admin/crm?${p}`, { cache: "no-store" });
    if (res.status === 401) { window.location.href = "/admin/login?next=/admin/crm"; return; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Could not load contacts"); return; }
    setError(null);
    setContacts(data.contacts || []);
    setStages(data.stages || []);
    setDue(data.due || 0);
    setCounts(Object.fromEntries((data.counts || []).map((c: { stage: string; n: number }) => [c.stage, c.n])));
  }, [q, stage, onlyDue]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/crm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setError(data.error || "Could not add contact"); return; }
    window.location.href = `/admin/crm/${data.id}`;
  };

  return (
    <>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.h1}>Clients</h1>
          <p className={styles.lead} style={{ margin: 0 }}>Every enquiry, payment link, payment and email, in one place.</p>
        </div>
        <button type="button" className={styles.primary} onClick={() => setAdding((v) => !v)}>{adding ? "Close" : "Add contact"}</button>
      </div>

      {adding && (
        <section className={styles.card}>
          <form className={styles.form} onSubmit={add}>
            <div className={styles.row}>
              <div className={styles.field}><label htmlFor="c-name">Name</label><input id="c-name" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className={styles.field}><label htmlFor="c-company">Business / college (optional)</label><input id="c-company" maxLength={120} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label htmlFor="c-email">Email</label><input id="c-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className={styles.field}><label htmlFor="c-phone">Phone</label><input id="c-phone" type="tel" inputMode="numeric" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            </div>
            <div className={styles.field}><label htmlFor="c-note">First note (optional)</label><textarea id="c-note" rows={2} maxLength={2000} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
            <button className={styles.primary} disabled={saving}>{saving ? "Saving…" : "Save contact"}</button>
          </form>
        </section>
      )}

      <section className={styles.card}>
        <div className={styles.tabs} role="tablist" aria-label="Filter by stage">
          <button type="button" role="tab" aria-selected={!stage && !onlyDue} className={`${styles.tab} ${!stage && !onlyDue ? styles.tabOn : ""}`} onClick={() => { setStage(""); setOnlyDue(false); }}>All <span>{total}</span></button>
          <button type="button" role="tab" aria-selected={onlyDue} className={`${styles.tab} ${onlyDue ? styles.tabOn : ""} ${due ? styles.tabAlert : ""}`} onClick={() => { setOnlyDue(true); setStage(""); }}>Follow-ups due <span>{due}</span></button>
          {stages.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={stage === s} className={`${styles.tab} ${stage === s ? styles.tabOn : ""}`} onClick={() => { setStage(s); setOnlyDue(false); }}>
              {s} <span>{counts[s] || 0}</span>
            </button>
          ))}
        </div>
        <div className={styles.lookup}>
          <input type="search" placeholder="Search name, email, phone or business" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search contacts" />
        </div>
        {error && <div className={styles.err} style={{ marginBottom: "1rem" }}>{error}</div>}
        {contacts.length === 0 ? (
          <p className={styles.empty}>{q || stage || onlyDue ? "No contacts match this filter." : "No contacts yet. Quote-form enquiries and payment links appear here automatically."}</p>
        ) : (
          <table className={styles.table}>
            <thead><tr><th>Contact</th><th>Stage</th><th>Follow-up</th><th>Source</th><th>Last activity</th></tr></thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id}>
                  <td data-label="Contact">
                    <Link href={`/admin/crm/${c.id}`} className={styles.contactLink}>{c.name || c.email || c.phone}</Link>
                    <div className={styles.muted}>{[c.company, c.email, c.phone].filter(Boolean).join(" · ")}</div>
                  </td>
                  <td data-label="Stage"><span className={`${styles.status} ${styles["st_" + c.stage] || ""}`}>{c.stage}</span></td>
                  <td data-label="Follow-up">{c.follow_up ? <span className={c.follow_up <= today() ? styles.dueText : ""}>{c.follow_up}</span> : <span className={styles.muted}>None</span>}</td>
                  <td data-label="Source"><span className={styles.muted}>{c.source}</span></td>
                  <td data-label="Last activity"><span className={styles.muted}>{ist(c.last_activity_at)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
