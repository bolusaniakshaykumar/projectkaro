import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import AdminNav from "./AdminNav";
import styles from "../admin.module.css";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className={styles.shell}>
      <div className={styles.inner}>
        <AdminNav />
        {children}
      </div>
    </div>
  );
}
