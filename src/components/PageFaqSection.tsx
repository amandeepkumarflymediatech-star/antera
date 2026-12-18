import React from "react";
import { getFaqSection } from "@/lib/faqStore";
import { FaqAccordion } from "./FaqAccordion";

interface PageFaqSectionProps {
  pageKey: string;
  variant?: "home" | "about" | "card";
  defaultOpenFirst?: boolean;
  maxWidth?: number;
}

function renderTitleWithAccent(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) {
    return <span className="shimmer-text">{title}</span>;
  }
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <span className="shimmer-text">{last}</span>
    </>
  );
}

export async function PageFaqSection({
  pageKey,
  variant = "about",
  defaultOpenFirst = false,
  maxWidth,
}: PageFaqSectionProps) {
  const { section, items } = await getFaqSection(pageKey);
  if (!section.enabled || items.length === 0) {
    return null;
  }

  return (
    <section className={variant === "about" ? "section-pad" : "section-pad faq-section"}>
      <div className="container" style={maxWidth ? { maxWidth } : undefined}>
        <div className="section-heading reveal">
          {section.subtitle && <p className="subtitle">{section.subtitle}</p>}
          <h2>{renderTitleWithAccent(section.title)}</h2>
          <div className="gold-line" />
          {section.description && <p>{section.description}</p>}
        </div>
        <FaqAccordion
          items={items}
          variant={variant}
          defaultOpenFirst={defaultOpenFirst}
        />
      </div>
    </section>
  );
}
