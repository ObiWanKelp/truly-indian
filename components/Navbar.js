import Link from "next/link";
import { getCurrentUser } from "@/lib/getCurrentUser";
import LogoutButton from "./LogoutButton";
import styles from "./Navbar.module.css";

export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          Truly<span>Indian</span>
        </Link>

        <ul className={styles.links}>
          <li>
            <Link href="/">Home</Link>
          </li>

          {!user && (
            <>
              <li>
                <Link href="/login">Login</Link>
              </li>
              <li>
                <Link href="/register">Register</Link>
              </li>
            </>
          )}

          {user && (
            <>
              <li>
                <Link href="/account">Account</Link>
              </li>
              {user.role === "admin" && (
                <li>
                  <Link href="/admin" className={styles.adminBadge}>
                    Admin
                  </Link>
                </li>
              )}
              <li>
                <LogoutButton />
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
