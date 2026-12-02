"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "../../admin.module.css";
import { certSans, certSerif } from "@/components/Certificate/fonts";
import CertificateView from "@/components/Certificate/CertificateView";
import { bodyParts, DEFAULT_FOCUS, DEFAULT_SUBJECT, emailMessage, longDate, todayIST, type CertificateData } from "@/components/Certificate/certificate-data";

type Row = { id: number; cert_no: string; name: string; programme: string; created_at: string; emailed_at: string | null; emailed_to: string | null; data: CertificateData };
type Person = { name: string; email: string };

const blank = (): CertificateData => ({
  name: "",
  certNo: "",
  internId: "",
  programme: "Marketing Internship",
  role: "Marketing Intern",
  termStart: "2026-10-01",
  termEnd: "2026-11-30",
  mode: "Remote",
  focus: DEFAULT_FOCUS,
  issueDate: todayIST(),
  cohort: "Cohort I",
  distinction: false,
  bodyOverride: "",
});

const PRINT_CSS = `
#cert-print{position:absolute;left:-99999px;top:0}
@media print{
  @page{size:A4 landscape;margin:0}
  html,body{margin:0!important;padding:0!important;background:#fff!important;width:1123px!important;height:794px!important;overflow:hidden!important}
  body>*:not(#cert-print){display:none!important}
  #cert-print{position:static!important;left:auto!important;width:1123px;height:794px;page-break-after:avoid}
}`;

const fileName = (n: string) => `ProjectKaro_Internship_Certificate_${n.trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "") || "Certificate"}`;

export default function CertificatesAdminPage() {
  const [form, setForm] = useState<CertificateData>(blank);
  const [autoNumber, setAutoNumber] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [savedNo, setSavedNo] = useState<string | null>(null); // certNo already recorded with exactly this data
  const [filter, setFilter] = useState("");
  const [scale, setScale] = useState(1);
  const [mail, setMail] = useState({ to: "", subject: DEFAULT_SUBJECT, message: "" });
  const [mailEdited, setMailEdited] = useState(false);
  const [mailBusy, setMailBusy] = useState(false);
  const [mailError, setMailError] = useState<string | null>(null);
  const [mailNotice, setMailNotice] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const fontClass = `${certSerif.variable} ${certSans.variable}`;

  const handle401 = (res: Response) => {
    if (res.status === 401) window.location.href = "/admin/login?next=/admin/certificates";
  };

  const load = useCallback(async (programme: string, date: string, applyNumber: boolean) => {
    const res = await fetch(`/api/admin/certificates?programme=${encodeURIComponent(programme)}&date=${encodeURIComponent(date)}`, { cache: "no-store" });
    handle401(res);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error || "Could not load certificates");
    setRows(data.certificates || []);
    setPeople(data.people || []);
    if (applyNumber && data.next) setForm((f) => ({ ...f, certNo: data.next.certNo, internId: data.next.internId }));
  }, []);

  // Auto numbering follows the programme and the issue year.
  const year = form.issueDate.slice(0, 4);
  useEffect(() => {
    if (!autoNumber) return;
    const t = setTimeout(() => load(form.programme || "Marketing Internship", form.issueDate, true), 250);
    return () => clearTimeout(t);
  }, [autoNumber, form.programme, year, form.issueDate, load]);
  useEffect(() => {
    if (!autoNumber) load(form.programme || "Marketing Internship", form.issueDate, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Prefill from a client page: /admin/certificates?name=..
  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("name");
    if (n) setForm((f) => ({ ...f, name: n.slice(0, 80) }));
  }, []);

  // Scale the fixed-size sheet to the preview width.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / 1123)));
    ro.observe(el);
    setScale(Math.min(1, el.clientWidth / 1123));
    return () => ro.disconnect();
  }, []);

  // The pre-typed message follows the certificate until it is edited by hand.
  const autoMessage = emailMessage(form);
  useEffect(() => {
    if (!mailEdited) setMail((m) => ({ ...m, message: autoMessage }));
  }, [autoMessage, mailEdited]);

  const touch = () => setSavedNo(null);
  const set = (k: keyof CertificateData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const t = e.target as HTMLInputElement;
    touch();
    setForm((f) => ({ ...f, [k]: t.type === "checkbox" ? t.checked : t.value }));
  };

  const pickPerson = (name: string) => {
    if (!name) return;
    touch();
    setForm((f) => ({ ...f, name }));
    const p = people.find((x) => x.name === name);
    if (p?.email) setMail((m) => ({ ...m, to: p.email }));
  };

  const names = useMemo(() => {
    const seen = new Set<string>();
    const out: { name: string; hint: string }[] = [];
    for (const r of rows) if (!seen.has(r.name.toLowerCase())) { seen.add(r.name.toLowerCase()); out.push({ name: r.name, hint: `certificate ${r.cert_no}` }); }
    for (const p of people) if (!seen.has(p.name.toLowerCase())) { seen.add(p.name.toLowerCase()); out.push({ name: p.name, hint: "client" }); }
    return out;
  }, [rows, people]);

  const printNow = (name: string) => {
    const prev = document.title;
    document.title = fileName(name);
    const restore = () => {
      document.title = prev;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  };

  const issue = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (savedNo === form.certNo) return printNow(form.name);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/certificates", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
      handle401(res);
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return setError(d.error || "Could not save the certificate");
      setSavedNo(form.certNo);
      setNotice(`Saved ${form.certNo} for ${form.name}. Choose “Save as PDF” in the print window.`);
      await load(form.programme, form.issueDate, false);
      setTimeout(() => printNow(form.name), 150);
    } finally {
      setBusy(false);
    }
  };

  const draft = () => {
    setError(null);
    if (!form.name.trim()) return setError("Enter the person's name first.");
    printNow(form.name);
  };

  const open = (r: Row, thenPrint: boolean) => {
    setAutoNumber(false);
    setForm({ ...blank(), ...r.data });
    setSavedNo(r.cert_no);
    if (r.emailed_to) setMail((m) => ({ ...m, to: r.emailed_to as string }));
    setNotice(null);
    setError(null);
    if (thenPrint) setTimeout(() => printNow(r.name), 200);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const fresh = () => {
    setForm(blank());
    setAutoNumber(true);
    setSavedNo(null);
    setNotice(null);
    setError(null);
  };

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setMailError(null);
    setMailNotice(null);
    if (!form.name.trim()) return setMailError("Enter the person's name first.");
    setMailBusy(true);
    try {
      if (savedNo !== form.certNo) {
        const res = await fetch("/api/admin/certificates", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
        handle401(res);
        const d = await res.json().catch(() => ({}));
        if (!res.ok) return setMailError(d.error || "Could not save the certificate");
        setSavedNo(form.certNo);
      }
      const res = await fetch("/api/admin/certificates/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ certNo: form.certNo, ...mail }),
      });
      handle401(res);
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return setMailError(d.error || "Could not send the email");
      setMailNotice(`Sent ${form.certNo} to ${mail.to} from no-reply@projectkaro.com, with the PDF attached.`);
      await load(form.programme, form.issueDate, false);
    } finally {
      setMailBusy(false);
    }
  };

  const shown = rows.filter((r) => !filter.trim() || `${r.name} ${r.cert_no} ${r.programme}`.toLowerCase().includes(filter.trim().toLowerCase()));
  const sentence = () => {
    const b = bodyParts(form);
    return `${b.lead}${b.programme}${b.tail}`;
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.h1}>Certificates</h1>
          <p className={styles.lead}>Fill in the details (the number, ID and dates fill themselves), check the preview, then save and download the PDF.</p>
        </div>
        <button type="button" className={styles.ghost} onClick={fresh}>New certificate</button>
      </div>

      <form className={styles.card} onSubmit={issue}>
        <h2 className={styles.cardTitle}>Details</h2>
        <div className={styles.form}>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="c-name">Full name</label>
              <input id="c-name" value={form.name} onChange={set("name")} maxLength={80} placeholder="Priyanshu Sarjan" required />
            </div>
            <div className={styles.field}>
              <label htmlFor="c-pick">Fill the name from</label>
              <select id="c-pick" value="" onChange={(e) => pickPerson(e.target.value)}>
                <option value="">Clients and earlier certificates…</option>
                {names.map((n) => (
                  <option key={n.name} value={n.name}>{n.name} ({n.hint})</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="c-prog">Programme (bold in the sentence and printed on the seal)</label>
              <input id="c-prog" value={form.programme} onChange={set("programme")} maxLength={40} required />
            </div>
            <div className={styles.field}>
              <label htmlFor="c-role">Role</label>
              <input id="c-role" value={form.role} onChange={set("role")} maxLength={60} required />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="c-start">Start date</label>
              <input id="c-start" type="date" value={form.termStart} onChange={set("termStart")} required />
            </div>
            <div className={styles.field}>
              <label htmlFor="c-end">End date</label>
              <input id="c-end" type="date" value={form.termEnd} onChange={set("termEnd")} required />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="c-mode">Mode</label>
              <select id="c-mode" value={form.mode} onChange={set("mode")}>
                {["Remote", "On-site", "Hybrid"].map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="c-issue">Date of issue</label>
              <input id="c-issue" type="date" value={form.issueDate} onChange={set("issueDate")} required />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="c-focus">What the work was</label>
            <textarea id="c-focus" rows={2} value={form.focus} onChange={set("focus")} maxLength={220} />
            <span className={styles.hint}>Completes the sentence “…at ProjectKaro, working remotely on <strong>this text</strong>.”</span>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="c-no">Certificate number</label>
              <input id="c-no" value={form.certNo} onChange={(e) => { setAutoNumber(false); touch(); setForm((f) => ({ ...f, certNo: e.target.value })); }} maxLength={40} required />
            </div>
            <div className={styles.field}>
              <label htmlFor="c-id">Intern ID (leave empty to hide)</label>
              <input id="c-id" value={form.internId} onChange={(e) => { setAutoNumber(false); touch(); setForm((f) => ({ ...f, internId: e.target.value })); }} maxLength={30} />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="c-cohort">Seal text under the year</label>
              <input id="c-cohort" value={form.cohort} onChange={set("cohort")} maxLength={20} />
            </div>
            <div className={styles.field}>
              <span className={styles.label}>Options</span>
              <div className={styles.checks}>
                <label className={styles.check}>
                  <input type="checkbox" checked={autoNumber} onChange={(e) => setAutoNumber(e.target.checked)} /> Number automatically
                </label>
                <label className={styles.check}>
                  <input type="checkbox" checked={form.distinction} onChange={set("distinction")} /> With distinction
                </label>
              </div>
            </div>
          </div>

          <details className={styles.advanced} open={!!form.bodyOverride}>
            <summary>Write the whole sentence yourself</summary>
            <div className={styles.advancedBody}>
              <div className={styles.field}>
                <label htmlFor="c-body">Custom sentence (replaces the automatic one; nothing is bolded)</label>
                <textarea id="c-body" rows={4} value={form.bodyOverride} onChange={set("bodyOverride")} maxLength={600} placeholder={sentence()} />
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.ghost} onClick={() => { touch(); setForm((f) => ({ ...f, bodyOverride: sentence() })); }}>Start from the automatic sentence</button>
                <button type="button" className={styles.ghost} onClick={() => { touch(); setForm((f) => ({ ...f, bodyOverride: "" })); }}>Go back to automatic</button>
              </div>
            </div>
          </details>

          {error && <div className={styles.err}>{error}</div>}
          {notice && <div className={styles.ok}>{notice}</div>}
          <div className={styles.actions}>
            <button type="submit" className={styles.primary} disabled={busy}>
              {busy ? "Saving…" : savedNo === form.certNo ? "Download PDF" : "Save & download PDF"}
            </button>
            <button type="button" className={styles.ghost} onClick={draft}>Print a draft (not recorded)</button>
          </div>
        </div>
      </form>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Preview</h2>
        <div ref={stage} style={{ width: "100%", height: 794 * scale, overflow: "hidden", borderRadius: 8, boxShadow: "0 0 0 1px #2a2a3b" }}>
          <div style={{ width: 1123, height: 794, transform: `scale(${scale})`, transformOrigin: "top left" }}>
            <CertificateView data={form} />
          </div>
        </div>
        <p className={styles.hint} style={{ marginTop: 10 }}>
          A4 landscape, {longDate(form.issueDate)}. In the print window pick “Save as PDF”, paper A4, landscape, margins None, and turn on “Background graphics”.
        </p>
      </section>

      <form className={styles.card} onSubmit={sendEmail}>
        <h2 className={styles.cardTitle}>Email this certificate</h2>
        <div className={styles.form}>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="m-to">Send to</label>
              <input id="m-to" type="email" value={mail.to} onChange={(e) => setMail((m) => ({ ...m, to: e.target.value }))} maxLength={200} placeholder="name@example.com" required />
            </div>
            <div className={styles.field}>
              <label htmlFor="m-sub">Subject</label>
              <input id="m-sub" value={mail.subject} onChange={(e) => setMail((m) => ({ ...m, subject: e.target.value }))} maxLength={150} required />
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="m-msg">Message</label>
            <textarea id="m-msg" rows={14} value={mail.message} onChange={(e) => { setMailEdited(true); setMail((m) => ({ ...m, message: e.target.value })); }} maxLength={4000} required />
            <span className={styles.hint}>
              Already written from the details above, and it follows them until you edit it.{" "}
              {mailEdited && (
                <button type="button" className={styles.linkBtn} onClick={() => { setMailEdited(false); setMail((m) => ({ ...m, message: autoMessage })); }}>Reset to the pre-typed message</button>
              )}
            </span>
          </div>
          <p className={styles.hint} style={{ margin: 0 }}>Sent from no-reply@projectkaro.com with the certificate PDF attached. Replies go to contact@projectkaro.com. The certificate is saved first if it isn’t already.</p>
          {mailError && <div className={styles.err}>{mailError}</div>}
          {mailNotice && <div className={styles.ok}>{mailNotice}</div>}
          <div className={styles.actions}>
            <button type="submit" className={styles.primary} disabled={mailBusy}>{mailBusy ? "Sending…" : "Send email with certificate"}</button>
          </div>
        </div>
      </form>

      <section className={styles.card}>
        <div className={styles.headerRow}>
          <h2 className={styles.cardTitle} style={{ margin: 0 }}>Issued certificates ({rows.length})</h2>
          <div className={styles.lookup} style={{ margin: 0, minWidth: 240 }}>
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search name or number" aria-label="Search certificates" />
          </div>
        </div>
        {shown.length === 0 ? (
          <p className={styles.empty}>{rows.length ? "No match." : "Nothing issued from here yet."}</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr><th>Number</th><th>Name</th><th>Programme</th><th>Issued</th><th /></tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td data-label="Number">{r.cert_no}</td>
                  <td data-label="Name">{r.name}</td>
                  <td data-label="Programme">{r.programme}</td>
                  <td data-label="Issued">{longDate(r.data.issueDate)}{r.emailed_to && <div className={styles.muted}>Emailed to {r.emailed_to}</div>}</td>
                  <td>
                    <div className={styles.actions}>
                      <button type="button" className={styles.ghost} onClick={() => open(r, true)}>Download PDF</button>
                      <button type="button" className={styles.ghost} onClick={() => open(r, false)}>Open</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className={styles.hint} style={{ marginTop: 10 }}>Certificate numbers PK-MI-26-001 to 006 belong to the six interns issued on 1 Dec 2026; automatic numbering continues from 007.</p>
      </section>

      {mounted &&
        createPortal(
          <div id="cert-print" aria-hidden="true" className={fontClass}>
            <CertificateView data={form} />
          </div>,
          document.body,
        )}
    </>
  );
}
