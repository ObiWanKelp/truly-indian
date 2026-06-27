"use client";
// components/CommentsSection.js
import { useState } from "react";
import styles from "./CommentsSection.module.css";

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Avatar({ name, size = "md" }) {
  const letter = name?.[0]?.toUpperCase() || "U";
  return (
    <div className={`${styles.avatar} ${styles[`avatar_${size}`]}`}>
      {letter}
    </div>
  );
}

export default function CommentsSection({
  slug,
  subId,
  initialComments,
  isLoggedIn,
  currentUserId,
  currentUserName,
}) {
  const [comments, setComments] = useState(initialComments);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const remaining = 500 - text.length;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(
        `/api/places/${slug}/subplaces/${subId}/comment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to post comment.");
      } else {
        setComments((prev) => [data.comment, ...prev]);
        setText("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId) {
    if (deletingId) return;
    setDeletingId(commentId);

    try {
      const res = await fetch(
        `/api/places/${slug}/subplaces/${subId}/comment`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ commentId }),
        },
      );

      if (res.ok) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      }
    } catch {
      // silently ignore
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className={styles.section}>
      {/* Header */}
      <div className={styles.header}>
        <h2 className={styles.heading}>Discussion</h2>
        {comments.length > 0 && (
          <span className={styles.count}>{comments.length}</span>
        )}
      </div>

      {/* Comment form */}
      {isLoggedIn ? (
        <form onSubmit={handleSubmit} className={styles.form}>
          <Avatar name={currentUserName} size="lg" />
          <div className={styles.inputCol}>
            <textarea
              className={styles.textarea}
              placeholder="Share your experience of this place…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              maxLength={500}
              disabled={submitting}
            />
            <div className={styles.formFooter}>
              {error && <span className={styles.formError}>{error}</span>}
              <span
                className={`${styles.charCount} ${remaining < 50 ? styles.charWarn : ""}`}
              >
                {remaining} left
              </span>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={submitting || !text.trim()}
              >
                {submitting ? "Posting…" : "Post"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className={styles.loginPrompt}>
          <span className={styles.loginIcon}>💬</span>
          <span>
            <a href="/login" className={styles.loginLink}>
              Log in
            </a>{" "}
            to share your experience
          </span>
        </div>
      )}

      {/* Divider */}
      {comments.length > 0 && <div className={styles.divider} />}

      {/* Comment list */}
      {comments.length === 0 ? (
        <p className={styles.empty}>
          No reviews yet — be the first to share your experience.
        </p>
      ) : (
        <ul className={styles.list}>
          {comments.map((c, i) => (
            <li key={c._id} className={styles.comment}>
              <Avatar name={c.user.name} size="md" />
              <div className={styles.commentBody}>
                <div className={styles.commentMeta}>
                  <span className={styles.commentAuthor}>{c.user.name}</span>
                  <span className={styles.commentTime}>
                    {timeAgo(c.createdAt)}
                  </span>
                  {currentUserId &&
                    String(c.user._id) === String(currentUserId) && (
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(c._id)}
                        disabled={deletingId === c._id}
                        aria-label="Delete comment"
                      >
                        {deletingId === c._id ? "Deleting…" : "Delete"}
                      </button>
                    )}
                </div>
                <p className={styles.commentText}>{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
