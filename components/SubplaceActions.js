"use client";
// components/SubplaceActions.js
import { useState } from "react";
import styles from "./SubplaceActions.module.css";

export default function SubplaceActions({
  slug,
  subId,
  initialVisited,
  initialFavourited,
  initialVisits,
  initialFavourites,
  isLoggedIn,
}) {
  const [visited, setVisited] = useState(initialVisited);
  const [favourited, setFavourited] = useState(initialFavourited);
  const [visits, setVisits] = useState(initialVisits);
  const [favourites, setFavourites] = useState(initialFavourites);
  const [visitPending, setVisitPending] = useState(false);
  const [favPending, setFavPending] = useState(false);

  async function toggleVisit() {
    if (!isLoggedIn || visitPending) return;
    setVisitPending(true);

    // Optimistic
    const next = !visited;
    setVisited(next);
    setVisits((v) => v + (next ? 1 : -1));

    try {
      const res = await fetch(`/api/places/${slug}/subplaces/${subId}/visit`, {
        method: "POST",
      });
      if (!res.ok) {
        // Rollback
        setVisited(!next);
        setVisits((v) => v + (next ? -1 : 1));
      } else {
        const data = await res.json();
        setVisited(data.visited);
        setVisits(data.totalVisits);
      }
    } catch {
      setVisited(!next);
      setVisits((v) => v + (next ? -1 : 1));
    } finally {
      setVisitPending(false);
    }
  }

  async function toggleFavourite() {
    if (!isLoggedIn || favPending) return;
    setFavPending(true);

    const next = !favourited;
    setFavourited(next);
    setFavourites((f) => f + (next ? 1 : -1));

    try {
      const res = await fetch(
        `/api/places/${slug}/subplaces/${subId}/favourite`,
        { method: "POST" },
      );
      if (!res.ok) {
        setFavourited(!next);
        setFavourites((f) => f + (next ? -1 : 1));
      } else {
        const data = await res.json();
        setFavourited(data.favourited);
        setFavourites(data.totalFavourites);
      }
    } catch {
      setFavourited(!next);
      setFavourites((f) => f + (next ? -1 : 1));
    } finally {
      setFavPending(false);
    }
  }

  return (
    <div className={styles.actions}>
      {/* Visited */}
      <button
        className={`${styles.btn} ${visited ? styles.visitedActive : styles.visitedInactive}`}
        onClick={toggleVisit}
        disabled={!isLoggedIn || visitPending}
        title={!isLoggedIn ? "Log in to mark as visited" : undefined}
      >
        <span className={styles.btnIcon}>{visited ? "✈️" : "🗺️"}</span>
        <span className={styles.btnLabel}>
          {visited ? "Visited" : "Mark as Visited"}
        </span>
        <span className={styles.btnCount}>{visits}</span>
      </button>

      {/* Favourite */}
      <button
        className={`${styles.btn} ${favourited ? styles.favActive : styles.favInactive}`}
        onClick={toggleFavourite}
        disabled={!isLoggedIn || favPending}
        title={!isLoggedIn ? "Log in to favourite" : undefined}
      >
        <span className={styles.btnIcon}>{favourited ? "❤️" : "🤍"}</span>
        <span className={styles.btnLabel}>
          {favourited ? "Favourited" : "Favourite"}
        </span>
        <span className={styles.btnCount}>{favourites}</span>
      </button>

      {!isLoggedIn && (
        <p className={styles.loginHint}>
          <a href="/login">Log in</a> to interact
        </p>
      )}
    </div>
  );
}
