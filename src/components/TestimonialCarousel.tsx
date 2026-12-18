"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { TESTIMONIALS } from "@/data/site";

export function TestimonialCarousel() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [offset, setOffset] = useState(0);
  const touchStartX = useRef(0);
  const total = TESTIMONIALS.length;

  const computeOffset = useCallback((idx: number) => {
    const el = carouselRef.current;
    if (!el) return 0;
    const w = el.offsetWidth;
    const vc = w < 640 ? 1 : w < 1024 ? 2 : 3;
    const gap = 24;
    const cardW = (w - gap * (vc - 1)) / vc;
    return idx * (cardW + gap);
  }, []);

  const goTo = useCallback(
    (idx: number) => {
      const next = (idx + total) % total;
      setCurrent(next);
      setOffset(computeOffset(next));
    },
    [computeOffset, total]
  );

  useEffect(() => {
    setOffset(computeOffset(current));
    const onResize = () => setOffset(computeOffset(current));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [computeOffset, current]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => {
        const next = (prev + 1) % total;
        setOffset(computeOffset(next));
        return next;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [computeOffset, total]);

  return (
    <>
      <div className="testimonial-carousel" id="testimonialCarousel" ref={carouselRef}>
        <div
          className="testimonials-track"
          id="testimonialTrack"
          style={{ transform: `translateX(-${offset}px)` }}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(dx) > 50) {
              goTo(dx < 0 ? current + 1 : current - 1);
            }
          }}
        >
          {TESTIMONIALS.map((t, i) => (
            <div key={t.name} className={`testimonial-card${i === current ? " active" : ""}`}>
              <div className="testimonial-quote">&ldquo;</div>
              <p className="testimonial-text">{t.text}</p>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div className="testimonial-author">
                  <div className="testimonial-author-initials">{t.initial}</div>
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-stars">★★★★★</div>
                    <div style={{ fontSize: "0.75rem", color: "#aaa", marginTop: 2 }}>📍 {t.location}</div>
                  </div>
                </div>
                <img src="/assets/images/logo.png" alt="" style={{ height: 28, opacity: 0.4 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="carousel-controls">
        <button className="carousel-btn" type="button" aria-label="Previous review" onClick={() => goTo(current - 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div className="carousel-dots" id="tDots">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.name}
              type="button"
              className={`carousel-dot${i === current ? " active" : ""}`}
              aria-label={`Review ${i + 1}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button className="carousel-btn" type="button" aria-label="Next review" onClick={() => goTo(current + 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </>
  );
}
