import type { Metadata } from "next";
import { SITE } from "@/data/site";
import { getPageSeoByRoute } from "@/lib/adminStore";

export interface PageSeoInput {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: "website" | "article";
  ogImage?: string;
  robots?: { index: boolean; follow: boolean };
}

function parseRobotsString(robotsStr: string | null | undefined, fallback: { index: boolean; follow: boolean }) {
  if (!robotsStr) return fallback;
  const lower = robotsStr.toLowerCase();
  return {
    index: !lower.includes("noindex"),
    follow: !lower.includes("nofollow"),
  };
}

export function buildMetadata({
  title,
  description,
  path,
  keywords,
  ogTitle,
  ogDescription,
  ogType = "website",
  ogImage = SITE.defaultOgImage,
  robots = { index: true, follow: true },
}: PageSeoInput): Metadata {
  const canonicalUrl = `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
  const resolvedImage = ogImage.startsWith("http") ? ogImage : `${SITE.url}${ogImage}`;

  return {
    title,
    description,
    keywords: keywords || undefined,
    robots,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: ogTitle || title,
      description: ogDescription || description,
      type: ogType,
      url: canonicalUrl,
      images: [{ url: resolvedImage }],
    },
  };
}

export async function buildDynamicMetadata(defaults: PageSeoInput): Promise<Metadata> {
  const override = await getPageSeoByRoute(defaults.path);
  if (!override) {
    return buildMetadata(defaults);
  }

  const canonicalUrl =
    override.canonical_url ||
    `${SITE.url}${defaults.path.startsWith("/") ? defaults.path : `/${defaults.path}`}`;
  const ogImg = override.og_image || defaults.ogImage || SITE.defaultOgImage;
  const resolvedOgImg = ogImg.startsWith("http") ? ogImg : `${SITE.url}${ogImg}`;

  const twImg = override.twitter_image || resolvedOgImg;
  const resolvedTwImg = twImg.startsWith("http") ? twImg : `${SITE.url}${twImg}`;

  return {
    title: override.title || defaults.title,
    description: override.description || defaults.description,
    keywords: override.keywords || defaults.keywords || undefined,
    robots: parseRobotsString(override.robots, defaults.robots || { index: true, follow: true }),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: override.og_title || override.title || defaults.ogTitle || defaults.title,
      description:
        override.og_description ||
        override.description ||
        defaults.ogDescription ||
        defaults.description,
      type: defaults.ogType || "website",
      url: canonicalUrl,
      images: [{ url: resolvedOgImg }],
    },
    twitter:
      override.twitter_title || override.twitter_description || override.twitter_card
        ? {
            card: (override.twitter_card as "summary" | "summary_large_image") || "summary_large_image",
            title: override.twitter_title || override.title || defaults.title,
            description: override.twitter_description || override.description || defaults.description,
            images: [resolvedTwImg],
          }
        : undefined,
  };
}

export function buildFaqJsonLd(items: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
