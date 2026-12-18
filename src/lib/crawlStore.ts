import fs from "node:fs/promises";
import path from "node:path";
import type { MetadataRoute } from "next";
import type { RowDataPacket } from "mysql2/promise";
import { SITE } from "@/data/site";
import { ensureAdminTables, getPool } from "./db";
import { getAllPageSeo } from "./adminStore";
import { getBusinessSettings } from "./adminDynamicStore";
import { getBlogPosts, getGalleryItems, getMenuCategories } from "./queries";

const SETTINGS_JSON_PATH = path.resolve(process.cwd(), "content", "site-settings.json");

export type SitemapChangeFreq =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export interface CustomSitemapUrl {
  path: string;
  changeFrequency: SitemapChangeFreq;
  priority: number;
}

export interface CrawlConfig {
  baseUrl: string;
  robotsMode: "auto" | "custom";
  robotsCustom: string;
  llmsMode: "auto" | "custom";
  llmsCustom: string;
  llmsExtraNotes: string;
  sitemapIncludeMenuCategories: boolean;
  sitemapIncludeBlogs: boolean;
  sitemapIncludeImages: boolean;
  sitemapExcludedPaths: string[];
  sitemapExtraUrls: CustomSitemapUrl[];
}

export function normalizeBaseUrl(raw?: string): string {
  const cleaned = (raw || SITE.url).trim().replace(/\/+$/, "");
  if (!cleaned) return SITE.url;
  return /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
}

export function generateDefaultRobotsTxt(baseUrl: string): string {
  const base = normalizeBaseUrl(baseUrl);
  return [
    `# Dynamic robots.txt for ${SITE.name}`,
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin/",
    "",
    "# AI Search & LLM Crawlers",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    `# LLMs Directory: ${base}/llms.txt`,
    "",
  ].join("\n");
}

export const DEFAULT_CRAWL_CONFIG: CrawlConfig = {
  baseUrl: SITE.url,
  robotsMode: "auto",
  robotsCustom: "",
  llmsMode: "auto",
  llmsCustom: "",
  llmsExtraNotes: "",
  sitemapIncludeMenuCategories: true,
  sitemapIncludeBlogs: true,
  sitemapIncludeImages: true,
  sitemapExcludedPaths: [],
  sitemapExtraUrls: [],
};

function parseJsonSafe<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val !== "string") return val as T;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

async function readSettingsJson(): Promise<Record<string, unknown>> {
  try {
    const raw = await fs.readFile(SETTINGS_JSON_PATH, "utf8");
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function getCrawlConfig(): Promise<CrawlConfig> {
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT setting_value FROM site_settings WHERE setting_key = 'crawl_config' LIMIT 1"
      );
      if (rows.length > 0 && rows[0].setting_value) {
        const parsed = parseJsonSafe<Partial<CrawlConfig>>(rows[0].setting_value, {});
        return {
          ...DEFAULT_CRAWL_CONFIG,
          ...parsed,
          baseUrl: normalizeBaseUrl(parsed.baseUrl),
          sitemapExcludedPaths: Array.isArray(parsed.sitemapExcludedPaths)
            ? parsed.sitemapExcludedPaths
            : [],
          sitemapExtraUrls: Array.isArray(parsed.sitemapExtraUrls) ? parsed.sitemapExtraUrls : [],
        };
      }
    } catch (err) {
      console.warn("[crawlStore] Falling back to site-settings.json:", (err as Error).message);
    }
  }

  const file = await readSettingsJson();
  const parsed = (file.crawl_config || {}) as Partial<CrawlConfig>;
  return {
    ...DEFAULT_CRAWL_CONFIG,
    ...parsed,
    baseUrl: normalizeBaseUrl(parsed.baseUrl),
    sitemapExcludedPaths: Array.isArray(parsed.sitemapExcludedPaths)
      ? parsed.sitemapExcludedPaths
      : [],
    sitemapExtraUrls: Array.isArray(parsed.sitemapExtraUrls) ? parsed.sitemapExtraUrls : [],
  };
}

export async function saveCrawlConfig(input: Partial<CrawlConfig>): Promise<CrawlConfig> {
  const current = await getCrawlConfig();
  const merged: CrawlConfig = {
    ...current,
    ...input,
    baseUrl: normalizeBaseUrl(input.baseUrl ?? current.baseUrl),
    robotsMode: input.robotsMode === "custom" ? "custom" : "auto",
    llmsMode: input.llmsMode === "custom" ? "custom" : "auto",
    robotsCustom: typeof input.robotsCustom === "string" ? input.robotsCustom : current.robotsCustom,
    llmsCustom: typeof input.llmsCustom === "string" ? input.llmsCustom : current.llmsCustom,
    llmsExtraNotes:
      typeof input.llmsExtraNotes === "string" ? input.llmsExtraNotes : current.llmsExtraNotes,
    sitemapExcludedPaths: Array.isArray(input.sitemapExcludedPaths)
      ? input.sitemapExcludedPaths.map((s) => String(s).trim()).filter(Boolean)
      : current.sitemapExcludedPaths,
    sitemapExtraUrls: Array.isArray(input.sitemapExtraUrls)
      ? input.sitemapExtraUrls
          .filter((u) => u && String(u.path || "").trim())
          .map((u) => ({
            path: String(u.path).trim(),
            changeFrequency: u.changeFrequency || "monthly",
            priority: Math.max(0.1, Math.min(1.0, Number(u.priority) || 0.5)),
          }))
      : current.sitemapExtraUrls,
  };

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES ('crawl_config', ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [JSON.stringify(merged)]
    );
    return merged;
  }

  const existing = await readSettingsJson();
  existing.crawl_config = merged;
  await fs.mkdir(path.dirname(SETTINGS_JSON_PATH), { recursive: true });
  await fs.writeFile(SETTINGS_JSON_PATH, JSON.stringify(existing, null, 2), "utf8");
  return merged;
}

function resolveFullUrl(baseUrl: string, maybeRelative: string): string {
  if (/^https?:\/\//i.test(maybeRelative)) return maybeRelative;
  const p = maybeRelative.startsWith("/") ? maybeRelative : `/${maybeRelative}`;
  return `${baseUrl}${p}`;
}

function normalizePathKey(p: string): string {
  const trimmed = p.trim();
  if (!trimmed || trimmed === "/") return "/";
  return trimmed.startsWith("/") ? trimmed.replace(/\/+$/, "") : `/${trimmed.replace(/\/+$/, "")}`;
}

const CORE_SITEMAP_PAGES: Array<{
  path: string;
  title: string;
  summary: string;
  changeFrequency: SitemapChangeFreq;
  priority: number;
}> = [
  {
    path: "/",
    title: "Home",
    summary: "Signature Indian dining experience, chef specials, grand feasts, and table bookings.",
    changeFrequency: "weekly",
    priority: 1.0,
  },
  {
    path: "/menu",
    title: "Full Menu",
    summary: "Complete regional Indian menu with vegetarian, non-veg, biryani, flame grills, dosas, desserts, and drinks.",
    changeFrequency: "weekly",
    priority: 0.9,
  },
  {
    path: "/catering",
    title: "Catering & Events",
    summary: "Wedding, corporate, and family event catering across Sydney with customised Indian menus.",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    path: "/function-centre",
    title: "Function Centre",
    summary: "Private event hall and banquet venue in Riverstone for birthdays, engagements, and celebrations.",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    path: "/reservation",
    title: "Reserve a Table",
    summary: "Online table reservations and group dining enquiries at Antera Riverstone.",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    path: "/blog",
    title: "Journal & Food Guides",
    summary: "Culinary guides, regional Indian cuisine stories, and dining tips.",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    path: "/about",
    title: "Our Story",
    summary: "Our heritage, kitchen philosophy, regional spice blends, and hospitality story.",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    path: "/franchise",
    title: "Franchise",
    summary: "Partnership and franchise enquiry opportunities with Antera hospitality.",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    path: "/contact",
    title: "Contact Us",
    summary: "Location, trading hours, phone numbers, map directions, and contact form.",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    path: "/gallery",
    title: "Photo Gallery",
    summary: "Food photography, thalis, biryanis, tandoor platters, and dining ambience.",
    changeFrequency: "monthly",
    priority: 0.6,
  },
];

export async function buildDynamicRobotsTxt(): Promise<string> {
  const config = await getCrawlConfig();
  if (config.robotsMode === "custom" && config.robotsCustom.trim()) {
    return config.robotsCustom.endsWith("\n") ? config.robotsCustom : `${config.robotsCustom}\n`;
  }
  return generateDefaultRobotsTxt(config.baseUrl);
}

export async function buildDynamicSitemap(): Promise<MetadataRoute.Sitemap> {
  const [config, seoOverrides, categories, blogPosts, gallery] = await Promise.all([
    getCrawlConfig(),
    getAllPageSeo(),
    getMenuCategories(),
    getBlogPosts(),
    getGalleryItems(),
  ]);

  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const now = new Date();

  const excludedSet = new Set(
    config.sitemapExcludedPaths.map((p) => normalizePathKey(p.replace(baseUrl, "")))
  );
  for (const seo of seoOverrides) {
    if ((seo.robots || "").toLowerCase().includes("noindex")) {
      excludedSet.add(normalizePathKey(seo.route_path));
    }
  }

  const isExcluded = (routePath: string) => excludedSet.has(normalizePathKey(routePath));

  const entries: MetadataRoute.Sitemap = [];

  for (const page of CORE_SITEMAP_PAGES) {
    if (isExcluded(page.path)) continue;

    let images: string[] | undefined;
    if (config.sitemapIncludeImages) {
      if (page.path === "/") {
        images = [
          resolveFullUrl(baseUrl, "/assets/images/hero/hero-with-food.png"),
          resolveFullUrl(baseUrl, "/assets/images/dishes/grand_feast.jpg"),
          resolveFullUrl(baseUrl, SITE.logo),
        ];
      } else if (page.path === "/menu") {
        const dishImgs = categories
          .flatMap((c) => c.items)
          .map((i) => i.localImage || i.image)
          .filter((img): img is string => Boolean(img))
          .slice(0, 12)
          .map((img) => resolveFullUrl(baseUrl, img));
        if (dishImgs.length > 0) images = Array.from(new Set(dishImgs));
      } else if (page.path === "/gallery") {
        const galImgs = gallery
          .map((g) => g.src)
          .filter(Boolean)
          .slice(0, 12)
          .map((img) => resolveFullUrl(baseUrl, img));
        if (galImgs.length > 0) images = Array.from(new Set(galImgs));
      }
    }

    entries.push({
      url: resolveFullUrl(baseUrl, page.path),
      lastModified: now,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      ...(images && images.length > 0 ? { images } : {}),
    });
  }

  if (config.sitemapIncludeMenuCategories) {
    for (const cat of categories) {
      const slug = (cat.id || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^cat-/, "");
      const catPath = `/menu?category=${slug}`;
      if (isExcluded(catPath) || isExcluded(`/menu`)) continue;

      const catImages = config.sitemapIncludeImages
        ? Array.from(
            new Set(
              cat.items
                .map((i) => i.localImage || i.image)
                .filter((img): img is string => Boolean(img))
                .slice(0, 5)
                .map((img) => resolveFullUrl(baseUrl, img))
            )
          )
        : undefined;

      entries.push({
        url: `${baseUrl}/menu?category=${encodeURIComponent(slug)}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.6,
        ...(catImages && catImages.length > 0 ? { images: catImages } : {}),
      });
    }
  }

  if (config.sitemapIncludeBlogs) {
    for (const post of blogPosts) {
      const postPath = `/blog/${post.slug}`;
      if (isExcluded(postPath)) continue;

      const parsedDate = post.dateText ? new Date(post.dateText) : now;
      const lastMod = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
      const postImages =
        config.sitemapIncludeImages && post.featuredImage
          ? [resolveFullUrl(baseUrl, post.featuredImage)]
          : undefined;

      entries.push({
        url: resolveFullUrl(baseUrl, postPath),
        lastModified: lastMod,
        changeFrequency: "monthly",
        priority: 0.7,
        ...(postImages ? { images: postImages } : {}),
      });
    }
  }

  for (const extra of config.sitemapExtraUrls) {
    if (!extra.path) continue;
    const fullUrl = resolveFullUrl(baseUrl, extra.path);
    if (entries.some((e) => e.url === fullUrl)) continue;
    entries.push({
      url: fullUrl,
      lastModified: now,
      changeFrequency: extra.changeFrequency || "monthly",
      priority: extra.priority ?? 0.5,
    });
  }

  return entries;
}

export async function generateDefaultLlmsTxt(configOverride?: CrawlConfig): Promise<string> {
  const [config, settings, categories, posts, seoOverrides] = await Promise.all([
    configOverride ? Promise.resolve(configOverride) : getCrawlConfig(),
    getBusinessSettings(),
    getMenuCategories(),
    getBlogPosts(),
    getAllPageSeo(),
  ]);

  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const seoMap = new Map(seoOverrides.map((s) => [normalizePathKey(s.route_path), s]));
  const totalDishes = categories.reduce((acc, c) => acc + c.items.length, 0);

  const lines: string[] = [
    `# ${settings.restaurantName || SITE.name}`,
    "",
    `> ${settings.tagline || SITE.tagline}. Authentic regional Indian restaurant in Riverstone, Sydney NSW serving biryanis, tandoor flame grills, curries, dosas, grand feasts, and private event catering.`,
    "",
    "## Restaurant Overview & Contact",
    `- Website: ${baseUrl}`,
    `- Location: ${settings.address || SITE.address.formatted}`,
    `- Primary Phone: ${settings.phonePrimary}`,
    ...(settings.phoneSecondary ? [`- Secondary Phone: ${settings.phoneSecondary}`] : []),
    `- Email: ${settings.email}`,
    `- Weekday Hours (Mon-Fri): ${settings.weekdayHours}`,
    `- Weekend Hours (Sat-Sun): ${settings.weekendHours}`,
    ...(settings.hoursNote ? [`- Kitchen Note: ${settings.hoursNote}`] : []),
    `- Online Ordering: ${settings.onlineOrderUrl}`,
    `- WhatsApp Concierge: ${settings.whatsappUrl}`,
    "",
    "## Core Pages",
  ];

  for (const page of CORE_SITEMAP_PAGES) {
    const seo = seoMap.get(normalizePathKey(page.path));
    if (seo && (seo.robots || "").toLowerCase().includes("noindex")) continue;
    const desc = seo?.description?.trim() || page.summary;
    const title = seo?.title?.trim() || page.title;
    lines.push(`- [${title}](${resolveFullUrl(baseUrl, page.path)}): ${desc}`);
  }

  lines.push("");
  lines.push(`## Live Menu Categories (${categories.length} Categories, ${totalDishes} Dishes)`);
  for (const cat of categories) {
    const slug = (cat.id || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^cat-/, "");
    const highlights = cat.items
      .slice(0, 5)
      .map((item) => {
        const price = item.prices?.[0]?.value ? ` (${item.prices[0].value})` : "";
        return `${item.name}${price}`;
      })
      .join(", ");
    const descPart = cat.description ? `${cat.description} ` : "";
    lines.push(
      `- [${cat.name} (${cat.items.length} items)](${baseUrl}/menu?category=${encodeURIComponent(slug)}): ${descPart}${highlights ? `Popular dishes: ${highlights}.` : ""}`
    );
  }

  if (posts.length > 0) {
    lines.push("");
    lines.push(`## Published Blog Guides (${posts.length} Articles)`);
    for (const post of posts) {
      const seo = seoMap.get(normalizePathKey(`/blog/${post.slug}`));
      if (seo && (seo.robots || "").toLowerCase().includes("noindex")) continue;
      const summary = post.excerpt || post.lead || post.category || "Culinary guide from Antera Riverstone.";
      lines.push(`- [${post.title}](${baseUrl}/blog/${post.slug}): ${summary}`);
    }
  }

  if (config.llmsExtraNotes.trim()) {
    lines.push("");
    lines.push("## Additional Notes for AI Assistants");
    lines.push(config.llmsExtraNotes.trim());
  }

  lines.push("");
  lines.push("## Machine-Readable & Crawl Resources");
  lines.push(`- [XML Sitemap](${baseUrl}/sitemap.xml): Full dynamic sitemap of pages, menu categories, blog posts, and images.`);
  lines.push(`- [Robots Policy](${baseUrl}/robots.txt): Dynamic crawler directives.`);
  lines.push(`- [LLMs Directory](${baseUrl}/llms.txt): Canonical AI overview document.`);
  lines.push("");

  return lines.join("\n");
}

export async function buildDynamicLlmsTxt(): Promise<string> {
  const config = await getCrawlConfig();
  if (config.llmsMode === "custom" && config.llmsCustom.trim()) {
    return config.llmsCustom.endsWith("\n") ? config.llmsCustom : `${config.llmsCustom}\n`;
  }
  return generateDefaultLlmsTxt(config);
}
