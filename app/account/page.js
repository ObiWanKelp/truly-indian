import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/getCurrentUser";
import LogoutButton from "@/components/LogoutButton";
import styles from "./page.module.css";

export const metadata = { title: "My Account — Truly Indian" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const initials = user.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>My Account</h1>
        <p>Your Truly Indian profile</p>
      </div>

      <div className={styles.card}>
        <div className={styles.avatar}>{initials}</div>

        <div className={styles.rows}>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Name</span>
            <span className={styles.rowValue}>{user.name || "—"}</span>
          </div>

          <div className={styles.row}>
            <span className={styles.rowLabel}>Email</span>
            <span className={styles.rowValue}>{user.email}</span>
          </div>

          <div className={styles.row}>
            <span className={styles.rowLabel}>Role</span>
            <span className={styles.rowValue}>
              <span
                className={`${styles.roleBadge} ${
                  user.role === "admin"
                    ? styles.roleBadgeAdmin
                    : styles.roleBadgeUser
                }`}
              >
                {user.role || "user"}
              </span>
            </span>
          </div>
        </div>

        <div className={styles.actions}>
          {user.role === "admin" && (
            <Link href="/admin" className="btn btn-secondary">
              Admin Panel
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
