"use client";

import React, { useEffect, useState } from "react";

export interface LightboxItem {
  src: string;
  alt: string;
}

export function GalleryPreviewGrid({ items }: { items: LightboxItem[] }) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowLeft") setActiveIdx((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
      if (e.key === "ArrowRight") setActiveIdx((prev) => (prev === null ? null : (prev + 1) % items.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIdx, items.length]);

  return (
    <>
      <div className="masonry-grid">
        {items.map((item, idx) => (
          <div
            key={item.src}
            className="masonry-item"
            onClick={() => setActiveIdx(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setActiveIdx(idx);
            }}
          >
            <img src={item.src} alt={item.alt} loading="lazy" />
            <div className="masonry-overlay">
              <span>View</span>
            </div>
          </div>
        ))}
      </div>

      {activeIdx !== null && (
        <div
          className="lightbox open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIdx(null);
          }}
        >
          <span className="lightbox-close" onClick={() => setActiveIdx(null)}>
            &times;
          </span>
          <span
            className="lightbox-prev"
            onClick={() => setActiveIdx((activeIdx - 1 + items.length) % items.length)}
          >
            &#8592;
          </span>
          <img className="lightbox-img" src={items[activeIdx].src} alt={items[activeIdx].alt || "Gallery"} />
          <span className="lightbox-next" onClick={() => setActiveIdx((activeIdx + 1) % items.length)}>
            &#8594;
          </span>
        </div>
      )}
    </>
  );
}
