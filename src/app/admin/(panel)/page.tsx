import Link from "next/link";
import styles from "../admin.module.css";

export default function AdminDashboard() {
  return (
    <>
      <h1 className={styles.h1}>Admin</h1>
      <p className={styles.lead}>Choose a tool.</p>
      <div className={styles.grid}>
        <Link href="/admin/payments" className={styles.tile}>
          <h2>💳 Payments</h2>
          <p>Create Cashfree payment links on projectkaro.com, send them to clients and track who has paid.</p>
        </Link>
        <Link href="/admin/emails" className={styles.tile}>
          <h2>✉️ Emails</h2>
          <p>Send branded project start, delivery and custom emails from no-reply@projectkaro.com.</p>
        </Link>
      </div>
    </>
  );
}
