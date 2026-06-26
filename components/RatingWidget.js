"use client";
import { useState } from "react";
import styles from "./RatingWidget.module.css";

export default function RatingWidget({
  slug,
  subId,
  initialAvg,
  initialTotal,
  isLoggedIn,
}) {
  const [avg, setAvg]         = useState(Number(initialAvg) || 0);
  const [total, setTotal]     = useState(Number(initialTotal) || 0);
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);
  const [pending, setPending] = useState(false);
  const [status, setStatus]   = useState(null); // 'success' | 'error' | null

  async function handleRate(stars) {
    if (!isLoggedIn || pending) return;

    // Optimistic update
    const prevAvg   = avg;
    const prevTotal = total;
    const newTotal  = total + 1;
    const newAvg    = ((avg * total) + stars) / newTotal;
    setAvg(newAvg);
    setTotal(newTotal);
    setSelected(stars);
    setPending(true);
    setStatus(null);

    try {
      const res = await fetch(
        `/api/places/${slug}/subplaces/${subId}/rate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stars }),
        }
      );

      if (!res.ok) {
        // Rollback
        setAvg(prevAvg);
        setTotal(prevTotal);
        setSelected(0);
        const data = await res.json().catch(() => ({}));
        setStatus({ type: "error", msg: data.message || "Could not save rating." });
      } else {
        const data = await res.json();
        // Use server values if returned
        if (data.avgRating !== undefined) setAvg(data.avgRating);
        if (data.totalRatings !== undefined) setTotal(data.totalRatings);
        setStatus({ type: "success", msg: "Rating saved!" });
      }
    } catch {
      setAvg(prevAvg);
      setTotal(prevTotal);
      setSelected(0);
      setStatus({ type: "error", msg: "Network error. Try again." });
    } finally {
      setPending(false);
    }
  }

  const displayAvg = avg > 0 ? avg.toFixed(1) : "–";
  const activeVal  = hovered || selected;

  return (
    <div className={styles.widget}>
      <div className={styles.meta}>
        <span className={styles.avgScore}>★ {displayAvg}</span>
        <span className={styles.totalRatings}>
          {total > 0 ? `${total} rating${total !== 1 ? "s" : ""}` : "No ratings yet"}
        </span>
      </div>

      <div
        className={styles.stars}
        onMouseLeave={() => !pending && setHovered(0)}
        aria-label="Rate this place"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            className={[
              styles.star,
              !isLoggedIn ? styles.locked : "",
              n <= activeVal ? styles.filled : "",
              n <= hovered ? styles.hovered : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => handleRate(n)}
            onMouseEnter={() => isLoggedIn && !pending && setHovered(n)}
            disabled={pending || !isLoggedIn}
            aria-label={`Rate ${n} star${n !== 1 ? "s" : ""}`}
          >
            ★
          </button>
        ))}
      </div>

      {!isLoggedIn && (
        <span className={styles.hint}>Log in to rate</span>
      )}
      {pending && (
        <span className={styles.pending}>Saving…</span>
      )}
      {status?.type === "success" && (
        <span className={styles.success}>{status.msg}</span>
      )}
      {status?.type === "error" && (
        <span className={styles.hint} style={{ color: "var(--error)" }}>
          {status.msg}
        </span>
      )}
    </div>
  );
}
