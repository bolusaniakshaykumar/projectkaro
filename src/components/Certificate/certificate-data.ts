/** Shared certificate model + helpers (used by the admin page, the API and the preview). */
export type CertificateData = {
  name: string;
  certNo: string;
  internId: string;
  programme: string; // e.g. "Marketing Internship" (bold in the sentence, and printed around the seal)
  role: string; // e.g. "Marketing Intern"
  termStart: string; // YYYY-MM-DD
  termEnd: string; // YYYY-MM-DD
  mode: string; // Remote / On-site / Hybrid
  focus: string; // what the work was
  issueDate: string; // YYYY-MM-DD
  cohort: string; // e.g. "COHORT I"
  distinction: boolean;
  bodyOverride: string; // when non-empty, replaces the generated sentence (programme is not bolded)
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

export const DEFAULT_FOCUS = "client outreach and lead generation for the studio's web development and digital projects";

const parts = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
};

export function longDate(iso: string) {
  const p = parts(iso);
  return p ? `${p.d} ${MONTHS[p.m - 1]} ${p.y}` : "";
}

/** "1 Oct – 30 Nov 2026", or with both years when the term crosses a year. */
export function termLabel(start: string, end: string) {
  const a = parts(start), b = parts(end);
  if (!a || !b) return "";
  if (a.y === b.y) return `${a.d} ${SHORT[a.m - 1]} – ${b.d} ${SHORT[b.m - 1]} ${b.y}`;
  return `${a.d} ${SHORT[a.m - 1]} ${a.y} – ${b.d} ${SHORT[b.m - 1]} ${b.y}`;
}

/** "two-month", "ten-week" or "" when the term is not usable. Rounds to the nearest month. */
export function durationWord(start: string, end: string) {
  const a = parts(start), b = parts(end);
  if (!a || !b) return "";
  const s = Date.UTC(a.y, a.m - 1, a.d), e = Date.UTC(b.y, b.m - 1, b.d);
  if (e < s) return "";
  const days = Math.round((e - s) / 86400000) + 1;
  if (days < 28) {
    const w = Math.max(1, Math.round(days / 7));
    return `${WORDS[w - 1] ?? w}-week`;
  }
  const mo = Math.max(1, Math.round(days / 30.4));
  return `${WORDS[mo - 1] ?? mo}-month`;
}

/** "an" before a vowel sound, else "a" (good enough for these words). */
const article = (w: string) => (/^[aeiou]/i.test(w) ? "an" : "a");

export function bodyParts(d: CertificateData) {
  const dur = durationWord(d.termStart, d.termEnd);
  const lead = `has successfully completed ${dur ? `${article(dur)} ${dur} ` : "the "}`;
  const m = d.mode.trim().toLowerCase();
  const mode = m ? `, working ${m === "remote" ? "remotely" : m === "hybrid" ? "in a hybrid setup" : m === "on-site" ? "on-site" : m}` : "";
  const focus = d.focus.trim() ? ` on ${d.focus.trim()}` : "";
  const tail = ` at ProjectKaro${mode}${focus}${d.distinction ? ", and has been awarded this certificate with distinction" : ""}. We thank them for their contribution and wish them every success ahead.`;
  return { lead, programme: d.programme.trim(), tail };
}

export function sealYear(d: CertificateData) {
  const p = parts(d.termEnd) || parts(d.issueDate);
  return p ? String(p.y) : "";
}

export const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

/** Certificate number pieces: PK-MI-26-002 → { code: "MI", yy: "26", seq: 2 }. */
export function codeFor(programme: string) {
  const w = programme.trim().split(/\s+/).filter(Boolean);
  if (w.length >= 2) return (w[0][0] + w[1][0]).toUpperCase();
  return (w[0] || "XX").slice(0, 2).toUpperCase();
}
export const pad3 = (n: number) => String(n).padStart(3, "0");

/** Pre-typed email to the certificate holder; every field of the certificate that matters is filled in. */
export const DEFAULT_SUBJECT = "Your ProjectKaro Internship Completion Certificate";

export function emailMessage(d: CertificateData) {
  const first = d.name.trim().split(/\s+/)[0] || "there";
  const dur = durationWord(d.termStart, d.termEnd);
  const what = `${dur ? `${dur} ` : ""}${d.programme.trim() || "internship"}`;
  return [
    `Hi ${first},`,
    `Congratulations on completing your ${what} at ProjectKaro${d.distinction ? ", and on doing so with distinction" : ""}. Your certificate of completion is attached to this email as a PDF.`,
    `Certificate no.: ${d.certNo}. If anyone asks you to verify it, they can write to info@projectkaro.com and quote this number.`,
    `Thank you for the time and effort you put in during the internship. We wish you every success ahead.`,
    `Warm regards,\nAkshay Kumar Bolusani\nFounder, ProjectKaro\nwww.projectkaro.com`,
  ].join("\n\n");
}
