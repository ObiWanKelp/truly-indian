"use client";
// NOTE FOR DEVELOPER:
// This page requires authentication. Add /submit to your middleware matcher
// so unauthenticated users are redirected to /login before reaching this page.
// Example in middleware.js:
//   export const config = { matcher: ['/submit', '/account'] }
import { CldUploadWidget } from "next-cloudinary";
import { useEffect, useState } from "react";
import styles from "./page.module.css";

const INITIAL = { stateSlug: "", name: "", image: "", description: "" };

export default function SubmitPage() {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const [states, setStates] = useState([]);

  useEffect(() => {
    async function loadStates() {
      try {
        const res = await fetch("/api/places");
        const data = await res.json();
        setStates(data);
      } catch {
        setError("Failed to load states.");
      }
    }

    loadStates();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/places", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Submission failed. Please try again.");
      } else {
        setSuccess(true);
        setForm(INITIAL);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Submit a Destination</h1>
        <p>
          Suggest a new place to visit within an existing state or union
          territory.
        </p>
      </div>

      {success && (
        <div className="alert alert-success">
          Your destination has been submitted for admin review.
        </div>
      )}

      <div className={styles.card}>
        <p className={styles.tip}>
          Your destination will be reviewed by our admins before appearing
          publicly. Please ensure it belongs to an existing state or union
          territory and provide accurate details and a working image URL.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="stateSlug">State / Union Territory *</label>
            <select
              id="stateSlug"
              name="stateSlug"
              value={form.stateSlug}
              onChange={handleChange}
              required
              className={styles.stateSelect}
            >
              <option value="">Select a state</option>
              {states.map((state) => (
                <option key={state.slug} value={state.slug}>
                  {state.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="name">Destination Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="e.g. Tirupati"
            />
          </div>

          <div className="form-group">
            <label>Destination Image</label>

            <CldUploadWidget
              uploadPreset="truly-indian"
              options={{
                maxFiles: 1,
                resourceType: "image",
                clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
              }}
              onSuccess={(result) => {
                setForm((prev) => ({
                  ...prev,
                  image: result.info.secure_url,
                }));
              }}
            >
              {({ open }) => (
                <button
                  type="button"
                  className={`btn btn-secondary ${styles.uploadBtn}`}
                  onClick={() => open()}
                >
                  📷 Upload Image
                </button>
              )}
            </CldUploadWidget>

            {form.image && (
              <img
                src={form.image}
                alt="Preview"
                style={{
                  marginTop: "1rem",
                  width: "100%",
                  maxWidth: "350px",
                  borderRadius: "12px",
                }}
              />
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Tell travellers why this destination is worth visiting…"
              rows={4}
            />
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${styles.submitBtn}`}
            disabled={loading}
          >
            {loading ? "Submitting…" : "Submit Destination"}
          </button>
        </form>
      </div>
    </div>
  );
}
