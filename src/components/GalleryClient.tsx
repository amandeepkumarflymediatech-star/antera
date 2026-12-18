"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export interface GalleryItem {
  src: string;
  alt: string;
  type: string;
}

const FILTERS = [
  { key: "all", label: "All" },
  { key: "food", label: "Food" },
  { key: "ambience", label: "Ambience" },
  { key: "events", label: "Events" },
  { key: "team", label: "Team" },
];

export function GalleryClient({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState("all");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.type === filter);
  }, [filter, items]);

  useEffect(() => {
    if (activeIdx === null) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowLeft")
        setActiveIdx((prev) => (prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length));
      if (e.key === "ArrowRight")
        setActiveIdx((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIdx, visibleItems.length]);

  return (
    <div className="gallery-page">
      <div className="page-banner" style={{ marginTop: 0, background: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/assets/images/dishes/seafood.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg,rgba(26,10,18,0.85),rgba(109,46,138,0.65))",
          }}
        />
        <div className="page-banner-content">
          <p className="subtitle">Visual Feast</p>
          <h1>
            Our <span className="shimmer-text">Gallery</span>
          </h1>
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep">›</span>
            <span>Gallery</span>
          </div>
        </div>
      </div>

      <section className="section-pad">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">A Feast for the Eyes</p>
            <h2>
              Moments at <span className="shimmer-text">Antera</span>
            </h2>
            <div className="gold-line" />
          </div>

          <div className="gallery-filters reveal" style={{ justifyContent: "center" }}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter-btn gallery-filter-btn${filter === f.key ? " active" : ""}`}
                onClick={() => {
                  setFilter(f.key);
                  setActiveIdx(null);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 }}>
            {visibleItems.map((item, idx) => (
              <div
                key={`${item.src}-${idx}`}
                className="gallery-item"
                onClick={() => setActiveIdx(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setActiveIdx(idx);
                }}
              >
                <img src={item.src} alt={item.alt} loading="lazy" />
                <div className="gallery-item-overlay">
                  <div className="gallery-enlarge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.35-4.35" />
                      <line x1="11" y1="8" x2="11" y2="14" />
                      <line x1="8" y1="11" x2="14" y2="11" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeIdx !== null && visibleItems[activeIdx] && (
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
            onClick={() => setActiveIdx((activeIdx - 1 + visibleItems.length) % visibleItems.length)}
          >
            &#8592;
          </span>
          <img
            className="lightbox-img"
            src={visibleItems[activeIdx].src}
            alt={visibleItems[activeIdx].alt || "Gallery"}
          />
          <span
            className="lightbox-next"
            onClick={() => setActiveIdx((activeIdx + 1) % visibleItems.length)}
          >
            &#8594;
          </span>
        </div>
      )}
    </div>
  );
}
