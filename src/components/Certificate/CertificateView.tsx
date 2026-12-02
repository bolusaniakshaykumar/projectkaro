import { bodyParts, longDate, sealYear, termLabel, type CertificateData } from "./certificate-data";
import { SIGNATURE_PATHS, SIGNATURE_VIEWBOX } from "./signature";
import styles from "./certificate.module.css";

/** Rosette: two interleaved rings of 24 petals. */
const PETALS = Array.from({ length: 24 }, (_, i) => i * 15);
/** 120 tick marks inside the outer ring; every 5th is longer. */
const TICKS = Array.from({ length: 120 }, (_, i) => i * 3);

function Seal({ programme, year, cohort }: { programme: string; year: string; cohort: string }) {
  const top = "PROJECTKARO · VERIFIED";
  const bottom = (programme || "").toUpperCase().slice(0, 34);
  return (
    <svg className={styles.seal} viewBox="-80 -80 160 160" aria-hidden="true">
      <defs>
        {/* top: clockwise along the upper half. bottom: counter-clockwise along the lower half so it reads left to right */}
        <path id="pk-arc-top" d="M -62 0 A 62 62 0 0 1 62 0" />
        <path id="pk-arc-bottom" d="M -65.5 0 A 65.5 65.5 0 0 0 65.5 0" />
      </defs>
      <circle r="76.5" fill="none" stroke="#2563eb" strokeWidth="1" />
      {TICKS.map((a) => (
        <line key={a} x1="0" y1="-72.6" x2="0" y2={a % 15 === 0 ? "-75.8" : "-74.6"} stroke="#2563eb" strokeWidth=".55" transform={`rotate(${a})`} />
      ))}
      <circle cx="-65.3" cy="0" r="1.3" fill="#2563eb" />
      <circle cx="65.3" cy="0" r="1.3" fill="#2563eb" />
      <text className={styles.sealArc}>
        <textPath href="#pk-arc-top" startOffset="50%" textAnchor="middle">{top}</textPath>
      </text>
      <text className={styles.sealArc}>
        <textPath href="#pk-arc-bottom" startOffset="50%" textAnchor="middle">{bottom}</textPath>
      </text>
      <circle r="57" fill="none" stroke="#2563eb" strokeWidth=".6" opacity=".75" />
      <circle r="54.2" fill="none" stroke="#2563eb" strokeWidth="1.3" />
      <g fill="none" strokeWidth=".7">
        <g stroke="#2563eb" opacity=".55">
          {PETALS.map((a) => (
            <ellipse key={a} cx="35.2" cy="0" rx="16.4" ry="6.6" transform={`rotate(${a + 7.5})`} />
          ))}
        </g>
        <g stroke="#2563eb">
          {PETALS.map((a) => (
            <ellipse key={a} cx="35.4" cy="0" rx="15.6" ry="5.8" transform={`rotate(${a})`} />
          ))}
        </g>
      </g>
      <circle r="20.4" fill="#fdfcfa" stroke="#2563eb" strokeWidth="1.2" />
      <text className={styles.sealYear} x="0" y="-1.6" textAnchor="middle">{year}</text>
      <text className={styles.sealCohort} x="0" y="9.6" textAnchor="middle">{(cohort || "").toUpperCase()}</text>
    </svg>
  );
}

/** Long names shrink to stay on one line inside the sheet. */
const nameSize = (n: string) => (n.length > 24 ? { fontSize: `${Math.max(44, Math.floor((84 * 24) / n.length))}px` } : undefined);

export default function CertificateView({ data: d }: { data: CertificateData }) {
  const b = bodyParts(d);
  return (
    <div className={styles.sheet}>
      <div className={styles.frameOuter} />
      <div className={styles.frameInner} />
      <div className={styles.bar} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.logo} src="/logo.png" alt="ProjectKaro" />
      <div className={styles.ids}>
        <div><span>Certificate No.</span><b>{d.certNo}</b></div>
        {d.internId && <div><span>Intern ID</span><b>{d.internId}</b></div>}
      </div>
      <div className={styles.eyebrow}><i />Certificate of completion</div>
      <div className={styles.certify}>This is to certify that</div>
      <div className={styles.name} style={nameSize(d.name)}>{d.name || "Full name"}</div>
      <div className={styles.rule}><i /></div>
      <div className={styles.textBlock}>
      <p className={styles.body}>
        {d.bodyOverride.trim() ? (
          d.bodyOverride
        ) : (
          <>
            {b.lead}
            <strong>{b.programme}</strong>
            {b.tail}
          </>
        )}
      </p>
      <div className={styles.meta}>
        <div><span>Role</span>{d.role}</div>
        <div><span>Term</span>{termLabel(d.termStart, d.termEnd)}</div>
        <div><span>Mode</span>{d.mode}</div>
      </div>
      </div>
      <svg className={styles.sig} viewBox={SIGNATURE_VIEWBOX} aria-hidden="true">
        <g dangerouslySetInnerHTML={{ __html: SIGNATURE_PATHS }} />
      </svg>
      <div className={styles.sigLine} />
      <div className={styles.signer}>
        <b>Akshay Kumar Bolusani</b>
        <span>Founder, ProjectKaro</span>
      </div>
      <div className={styles.date}>{longDate(d.issueDate)}</div>
      <div className={styles.dateLine} />
      <div className={styles.dateLabel}>Date of issue</div>
      <Seal programme={d.programme} year={sealYear(d)} cohort={d.cohort} />
      <div className={styles.verify}>
        Verify this certificate: info@projectkaro.com · quote {d.certNo} · www.projectkaro.com
      </div>
    </div>
  );
}
