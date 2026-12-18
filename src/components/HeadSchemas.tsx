import React from "react";
import { headers } from "next/headers";
import { getPageSeoByRoute } from "@/lib/adminStore";
import { getFaqSection } from "@/lib/faqStore";
import { getBlogPostBySlug } from "@/lib/queries";
import { buildFaqJsonLd } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

const ROUTE_TO_FAQ_PAGE_KEY: Record<string, string> = {
  "/": "home",
  "/about": "about",
  "/catering": "catering",
  "/function-centre": "function-centre",
  "/franchise": "franchise",
  "/menu": "menu",
  "/contact": "contact",
  "/reservation": "reservation",
  "/gallery": "gallery",
  "/blog": "blog",
};

function normalizePath(raw: string): string {
  const clean = raw.split("?")[0].trim() || "/";
  if (clean.length > 1 && clean.endsWith("/")) return clean.slice(0, -1);
  return clean;
}

export async function HeadSchemas() {
  let rawPath = "/";
  try {
    const hdrs = await headers();
    const headerPath = hdrs.get("x-antera-pathname");
    if (!headerPath) return null;
    rawPath = headerPath;
  } catch {
    return null;
  }

  const pathname = normalizePath(rawPath);
  if (pathname.startsWith("/admin") || pathname.startsWith("/api") || pathname.startsWith("/_next")) {
    return null;
  }

  const faqPageKey = ROUTE_TO_FAQ_PAGE_KEY[pathname];
  const isBlogArticle = pathname.startsWith("/blog/") && pathname.length > "/blog/".length;
  const blogSlug = isBlogArticle ? decodeURIComponent(pathname.slice("/blog/".length)) : null;

  const [faqSectionResult, customSeo, blogPost] = await Promise.all([
    faqPageKey ? getFaqSection(faqPageKey) : Promise.resolve(null),
    getPageSeoByRoute(pathname),
    blogSlug ? getBlogPostBySlug(blogSlug) : Promise.resolve(null),
  ]);

  let customJsonLd: unknown = null;
  if (customSeo?.json_ld?.trim()) {
    try {
      customJsonLd = JSON.parse(customSeo.json_ld);
    } catch {
      customJsonLd = null;
    }
  }

  const blogPostingLd = blogPost?.seo?.jsonLd?.find(
    (item) => (item as Record<string, unknown>)["@type"] === "BlogPosting"
  ) as Record<string, unknown> | undefined;

  const pageFaqs = faqSectionResult?.section.enabled ? faqSectionResult.items : [];
  const blogFaqs = (blogPost?.faqs || []).filter((f) => f.question?.trim() && f.answer?.trim());

  return (
    <>
      {pageFaqs.length > 0 && <JsonLd data={buildFaqJsonLd(pageFaqs)} />}
      {blogPostingLd && <JsonLd data={blogPostingLd} />}
      {blogFaqs.length > 0 && <JsonLd data={buildFaqJsonLd(blogFaqs)} />}
      {customJsonLd !== null && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(customJsonLd) }}
        />
      )}
    </>
  );
}
