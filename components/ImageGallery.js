"use client";
// components/ImageGallery.js
//
// images shape: Array<{ url: string, uploadedBy?: string | null, createdAt?: string | null }>
// First image is the featured cover. Ready for multi-photo extension.

import { useState } from "react";
import Image from "next/image";
import styles from "./ImageGallery.module.css";

export default function ImageGallery({ images = [], name = "" }) {
  const [current, setCurrent] = useState(0);

  const hasImages = images.length > 0;
  const total = images.length;

  function prev() {
    setCurrent((c) => (c - 1 + total) % total);
  }
  function next() {
    setCurrent((c) => (c + 1) % total);
  }

  return (
    <div className={styles.wrapper}>
      {/* ── Featured image / carousel ── */}
      <div className={styles.carousel}>
        {hasImages ? (
          <>
            <div className={styles.imageWrap}>
              <Image
                key={images[current].url}
                src={images[current].url}
                alt={`${name} — photo ${current + 1}`}
                fill
                sizes="(max-width: 840px) 100vw, 780px"
                className={styles.image}
                priority={current === 0}
              />
            </div>

            {/* Arrows — only when multiple images */}
            {total > 1 && (
              <>
                <button
                  className={`${styles.arrow} ${styles.arrowPrev}`}
                  onClick={prev}
                  aria-label="Previous photo"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  className={`${styles.arrow} ${styles.arrowNext}`}
                  onClick={next}
                  aria-label="Next photo"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>

                {/* Dot indicators */}
                <div className={styles.dots}>
                  {images.map((_, i) => (
                    <button
                      key={i}
                      className={`${styles.dot} ${i === current ? styles.dotActive : ""}`}
                      onClick={() => setCurrent(i)}
                      aria-label={`Go to photo ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Photo count badge */}
            {total > 1 && (
              <div className={styles.countBadge}>
                {current + 1} / {total}
              </div>
            )}
          </>
        ) : (
          /* Empty state */
          <div className={styles.emptySlide}>
            <span className={styles.emptyIcon}>🏔️</span>
            <span className={styles.emptyText}>No photos yet</span>
          </div>
        )}
      </div>

      {/* ── Add photos CTA ── */}
      <button className={styles.addPhotosBtn} type="button" disabled>
        <span className={styles.addIcon}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
            <path d="M14 10l2 2" />
          </svg>
        </span>
        <div className={styles.addText}>
          <span className={styles.addTitle}>Add your photos</span>
          <span className={styles.addSub}>Help others discover this place</span>
        </div>
        <span className={styles.addBadge}>Coming soon</span>
      </button>
    </div>
  );
}
