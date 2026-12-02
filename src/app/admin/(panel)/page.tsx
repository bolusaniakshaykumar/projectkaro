import Link from "next/link";
import { listContacts } from "@/lib/server/crm";
import styles from "../admin.module.css";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const data = await listContacts({ due: true, limit: 8 }).catch(() => null);
  const due = data?.contacts ?? [];
  return (
    <>
      <h1 className={styles.h1}>Admin</h1>
      <p className={styles.lead}>Choose a tool.</p>

      {due.length > 0 && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Follow-ups due ({data?.due ?? due.length})</h2>
          <ul className={styles.payList}>
            {due.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/crm/${c.id}`} className={styles.contactLink}>{c.name || c.email || c.phone}</Link>
                <span className={styles.muted}>{c.stage} · due {c.follow_up}{c.company ? ` · ${c.company}` : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={styles.grid}>
        <Link href="/admin/crm" className={styles.tile}>
          <h2>👥 Clients</h2>
          <p>Every enquiry, payment link, payment and email per client, with stages, follow-ups and notes.</p>
        </Link>
        <Link href="/admin/payments" className={styles.tile}>
          <h2>💳 Payments</h2>
          <p>Create Cashfree payment links on projectkaro.com, send them to clients and track who has paid. Invoices go out automatically.</p>
        </Link>
        <Link href="/admin/certificates" className={styles.tile}>
          <h2>🎓 Certificates</h2>
          <p>Make internship completion certificates: details fill in automatically or by hand, with a live preview and a PDF download.</p>
        </Link>
        <Link href="/admin/emails" className={styles.tile}>
          <h2>✉️ Emails</h2>
          <p>Send branded project start, delivery and custom emails from no-reply@projectkaro.com.</p>
        </Link>
      </div>
    </>
  );
}
