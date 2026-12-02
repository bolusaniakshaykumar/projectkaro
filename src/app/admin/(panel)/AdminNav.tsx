"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import styles from "../admin.module.css";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/crm", label: "Clients" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/admin/certificates", label: "Certificates" },
  { href: "/admin/emails", label: "Emails" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };
  return (
    <nav className={styles.nav} aria-label="Admin">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={`${styles.navLink} ${(l.href === "/admin" ? pathname === l.href : pathname.startsWith(l.href)) ? styles.navActive : ""}`}>
          {l.label}
        </Link>
      ))}
      <span className={styles.navSpacer} />
      <button type="button" onClick={logout} className={styles.logout}>Log out</button>
    </nav>
  );
}
