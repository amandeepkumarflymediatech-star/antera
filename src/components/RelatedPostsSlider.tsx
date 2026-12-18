"use client";

import React, { useRef } from "react";
import Link from "next/link";

export interface RelatedPostSlide {
  slug: string;
  title: string;
  category: string | null;
  dateText: string | null;
  localFeaturedImage: string | null;
}

export function RelatedPostsSlider({ posts }: { posts: RelatedPostSlide[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const slideBy = (dir: number) => {
    const track = trackRef.current;
    if (!track) return;
    const width = track.clientWidth || 320;
    track.scrollBy({ left: dir * width, behavior: "smooth" });
  };

  return (
    <div className="post-related-slider">
      <div className="post-related-viewport">
        <div
          className="post-related-track"
          ref={trackRef}
          style={{ display: "flex", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none" }}
        >
          {posts.map((p) => (
            <Link key={p.slug} className="post-related-slide" href={`/blog/${p.slug}`}>
              {p.localFeaturedImage && (
                <img src={p.localFeaturedImage} alt={p.title} loading="lazy" />
              )}
              {p.category && <span className="post-related-category">{p.category}</span>}
              <strong>{p.title}</strong>
              {p.dateText && <small>{p.dateText}</small>}
            </Link>
          ))}
        </div>
      </div>
      <div className="post-related-controls">
        <button type="button" aria-label="Previous article" onClick={() => slideBy(-1)}>
          ←
        </button>
        <span>{posts.length} stories</span>
        <button type="button" aria-label="Next article" onClick={() => slideBy(1)}>
          →
        </button>
      </div>
    </div>
  );
}
