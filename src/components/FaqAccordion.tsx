"use client";

import React, { useState } from "react";

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
  variant?: "home" | "card" | "about";
  defaultOpenFirst?: boolean;
}

export function FaqAccordion({
  items,
  variant = "home",
  defaultOpenFirst = false,
}: FaqAccordionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(defaultOpenFirst ? 0 : null);

  const toggle = (idx: number) => {
    setOpenIdx((prev) => (prev === idx ? null : idx));
  };

  if (variant === "card") {
    return (
      <div className="faq-accordion reveal">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.question} className={`faq-item${isOpen ? " active" : ""}`}>
              <button
                type="button"
                className="faq-header"
                aria-expanded={isOpen}
                onClick={() => toggle(idx)}
              >
                <h3 className="faq-title">{item.question}</h3>
                <span className="faq-toggle-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </button>
              <div className="faq-content">
                <p>{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (variant === "about") {
    return (
      <div style={{ maxWidth: 840, margin: "32px auto 0" }} className="reveal">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.question} className="about-faq-item">
              <button
                className="about-faq-btn"
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(idx)}
              >
                <span>{item.question}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div className="about-faq-ans" style={{ display: isOpen ? "block" : "none" }}>
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="accordion">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.question} className="accordion-item reveal">
            <div
              className={`accordion-header${isOpen ? " active" : ""}`}
              onClick={() => toggle(idx)}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(idx);
                }
              }}
            >
              <h3>{item.question}</h3>
              <span className="accordion-icon">+</span>
            </div>
            <div className="accordion-body" style={{ display: isOpen ? "block" : "none" }}>
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
