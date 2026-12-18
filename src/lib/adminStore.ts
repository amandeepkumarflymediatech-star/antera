import fs from "node:fs/promises";
import path from "node:path";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { ensureAdminTables, ensureSubmissionTables, getPool } from "./db";
import type { BlogPostRecord } from "./queries";

const CONTENT_DIR = path.resolve(process.cwd(), "content");
const BLOGS_JSON_PATH = path.join(CONTENT_DIR, "blog-posts.json");
const SEO_OVERRIDES_PATH = path.join(CONTENT_DIR, "page-seo-overrides.json");
const SETTINGS_JSON_PATH = path.join(CONTENT_DIR, "site-settings.json");

export interface PageSeoRecord {
  id?: number;
  route_path: string;
  title: string;
  description: string | null;
  keywords: string | null;
  robots: string;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  twitter_card: string | null;
  twitter_title: string | null;
  twitter_description: string | null;
  twitter_image: string | null;
  json_ld: string | null;
}

export interface GlobalScripts {
  global_header_scripts: string;
  global_footer_scripts: string;
}

export interface AdminBlogInput {
  slug: string;
  title: string;
  lead?: string | null;
  category?: string | null;
  excerpt?: string | null;
  dateText?: string | null;
  readTime?: string | null;
  featuredImage?: string | null;
  contentHtml: string;
  faqs?: Array<{ question: string; answer: string }>;
  status?: "published" | "draft";
  seo?: {
    title?: string;
    description?: string;
    robots?: string;
    canonical?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    jsonLd?: string;
  };
}

function parseJsonSafe<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val !== "string") return val as T;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile(filePath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

// ============================================================
// GLOBAL HEADER & FOOTER SCRIPTS
// ============================================================

export async function getGlobalScripts(): Promise<GlobalScripts> {
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('global_header_scripts', 'global_footer_scripts')"
      );
      const map = new Map(rows.map((r) => [String(r.setting_key), String(r.setting_value || "")]));
      return {
        global_header_scripts: map.get("global_header_scripts") ?? "",
        global_footer_scripts: map.get("global_footer_scripts") ?? "",
      };
    } catch (err) {
      console.warn("[adminStore] Falling back to site-settings.json:", (err as Error).message);
    }
  }
  return readJsonFile<GlobalScripts>(SETTINGS_JSON_PATH, {
    global_header_scripts: "",
    global_footer_scripts: "",
  });
}

export async function saveGlobalScripts(scripts: GlobalScripts): Promise<void> {
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    for (const [k, v] of [
      ["global_header_scripts", scripts.global_header_scripts || ""],
      ["global_footer_scripts", scripts.global_footer_scripts || ""],
    ]) {
      await pool.query(
        `INSERT INTO site_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [k, v]
      );
    }
    return;
  }
  const existing = await readJsonFile<Record<string, unknown>>(SETTINGS_JSON_PATH, {});
  existing.global_header_scripts = scripts.global_header_scripts || "";
  existing.global_footer_scripts = scripts.global_footer_scripts || "";
  await writeJsonFile(SETTINGS_JSON_PATH, existing);
}

// ============================================================
// DYNAMIC PAGE SEO
// ============================================================

export function normalizeRoutePath(routePath: string): string {
  let p = (routePath || "/").trim();
  if (!p.startsWith("/")) p = "/" + p;
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p;
}

export async function getAllPageSeo(): Promise<PageSeoRecord[]> {
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT * FROM page_seo ORDER BY route_path ASC"
      );
      return rows.map((r) => ({
        id: Number(r.id),
        route_path: String(r.route_path),
        title: String(r.title || ""),
        description: r.description ? String(r.description) : null,
        keywords: r.keywords ? String(r.keywords) : null,
        robots: String(r.robots || "index, follow"),
        canonical_url: r.canonical_url ? String(r.canonical_url) : null,
        og_title: r.og_title ? String(r.og_title) : null,
        og_description: r.og_description ? String(r.og_description) : null,
        og_image: r.og_image ? String(r.og_image) : null,
        twitter_card: r.twitter_card ? String(r.twitter_card) : null,
        twitter_title: r.twitter_title ? String(r.twitter_title) : null,
        twitter_description: r.twitter_description ? String(r.twitter_description) : null,
        twitter_image: r.twitter_image ? String(r.twitter_image) : null,
        json_ld: r.json_ld ? String(r.json_ld) : null,
      }));
    } catch (err) {
      console.warn("[adminStore] Falling back to page-seo-overrides.json:", (err as Error).message);
    }
  }
  return readJsonFile<PageSeoRecord[]>(SEO_OVERRIDES_PATH, []);
}

export async function getPageSeoByRoute(routePath: string): Promise<PageSeoRecord | null> {
  const norm = normalizeRoutePath(routePath);
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT * FROM page_seo WHERE route_path = ? LIMIT 1",
        [norm]
      );
      if (rows.length > 0) {
        const r = rows[0];
        return {
          id: Number(r.id),
          route_path: String(r.route_path),
          title: String(r.title || ""),
          description: r.description ? String(r.description) : null,
          keywords: r.keywords ? String(r.keywords) : null,
          robots: String(r.robots || "index, follow"),
          canonical_url: r.canonical_url ? String(r.canonical_url) : null,
          og_title: r.og_title ? String(r.og_title) : null,
          og_description: r.og_description ? String(r.og_description) : null,
          og_image: r.og_image ? String(r.og_image) : null,
          twitter_card: r.twitter_card ? String(r.twitter_card) : null,
          twitter_title: r.twitter_title ? String(r.twitter_title) : null,
          twitter_description: r.twitter_description ? String(r.twitter_description) : null,
          twitter_image: r.twitter_image ? String(r.twitter_image) : null,
          json_ld: r.json_ld ? String(r.json_ld) : null,
        };
      }
      return null;
    } catch {
      // Fallback below
    }
  }
  const overrides = await readJsonFile<PageSeoRecord[]>(SEO_OVERRIDES_PATH, []);
  return overrides.find((o) => normalizeRoutePath(o.route_path) === norm) || null;
}

export async function upsertPageSeo(input: PageSeoRecord): Promise<PageSeoRecord> {
  const norm = normalizeRoutePath(input.route_path);
  const record: PageSeoRecord = {
    ...input,
    route_path: norm,
    robots: input.robots || "index, follow",
  };

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query(
      `INSERT INTO page_seo
       (route_path, title, description, keywords, robots, canonical_url, og_title, og_description, og_image, twitter_card, twitter_title, twitter_description, twitter_image, json_ld)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         description = VALUES(description),
         keywords = VALUES(keywords),
         robots = VALUES(robots),
         canonical_url = VALUES(canonical_url),
         og_title = VALUES(og_title),
         og_description = VALUES(og_description),
         og_image = VALUES(og_image),
         twitter_card = VALUES(twitter_card),
         twitter_title = VALUES(twitter_title),
         twitter_description = VALUES(twitter_description),
         twitter_image = VALUES(twitter_image),
         json_ld = VALUES(json_ld)`,
      [
        record.route_path,
        record.title,
        record.description || null,
        record.keywords || null,
        record.robots,
        record.canonical_url || null,
        record.og_title || null,
        record.og_description || null,
        record.og_image || null,
        record.twitter_card || null,
        record.twitter_title || null,
        record.twitter_description || null,
        record.twitter_image || null,
        record.json_ld || null,
      ]
    );
    return (await getPageSeoByRoute(norm)) || record;
  }

  const list = await readJsonFile<PageSeoRecord[]>(SEO_OVERRIDES_PATH, []);
  const idx = list.findIndex((x) => normalizeRoutePath(x.route_path) === norm);
  if (idx >= 0) list[idx] = { ...list[idx], ...record };
  else list.push({ ...record, id: Date.now() });
  await writeJsonFile(SEO_OVERRIDES_PATH, list);
  return record;
}

export async function createPageSeo(input: PageSeoRecord): Promise<PageSeoRecord> {
  const norm = normalizeRoutePath(input.route_path);
  const existing = await getPageSeoByRoute(norm);
  if (existing) {
    throw new Error(`SEO for route "${norm}" already exists. Use Update instead.`);
  }
  return upsertPageSeo(input);
}

export async function deletePageSeo(routePath: string): Promise<void> {
  const norm = normalizeRoutePath(routePath);
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query("DELETE FROM page_seo WHERE route_path = ?", [norm]);
    return;
  }
  const list = await readJsonFile<PageSeoRecord[]>(SEO_OVERRIDES_PATH, []);
  await writeJsonFile(
    SEO_OVERRIDES_PATH,
    list.filter((x) => normalizeRoutePath(x.route_path) !== norm)
  );
}

// ============================================================
// DYNAMIC BLOGS CRUD
// ============================================================

export interface AdminBlogRow extends BlogPostRecord {
  id: number | string;
  status: "published" | "draft";
}

function buildSeoJsonObject(input: AdminBlogInput) {
  const customLd: Array<Record<string, unknown>> = [];
  if (input.seo?.jsonLd?.trim()) {
    try {
      const parsed = JSON.parse(input.seo.jsonLd);
      if (Array.isArray(parsed)) customLd.push(...parsed);
      else customLd.push(parsed);
    } catch {
      // ignore invalid custom JSON-LD
    }
  }
  if (customLd.length === 0) {
    customLd.push({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: input.title,
      description: input.seo?.description || input.lead || input.excerpt || "",
      author: { "@type": "Organization", name: "Antera Restaurant" },
      publisher: { "@type": "Organization", name: "Antera Restaurant", url: "https://antera.com.au" },
    });
  }

  return {
    title: input.seo?.title || input.title,
    description: input.seo?.description || input.lead || input.excerpt || "",
    robots: input.seo?.robots || "index, follow",
    canonical: input.seo?.canonical || `https://antera.com.au/blog/${input.slug}`,
    openGraph: {
      "og:title": input.seo?.ogTitle || input.seo?.title || input.title,
      "og:description": input.seo?.ogDescription || input.seo?.description || input.lead || "",
      "og:type": "article",
      "og:image": input.seo?.ogImage || input.featuredImage || "",
    },
    jsonLd: customLd,
  };
}

async function seedBlogsToMysqlIfEmpty(pool: NonNullable<ReturnType<typeof getPool>>) {
  const [cntRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM blog_posts");
  if (Number(cntRows[0]?.cnt || 0) > 0) return;

  const list = await readJsonFile<Array<BlogPostRecord & { status?: string }>>(BLOGS_JSON_PATH, []);
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    if (!p.slug || !p.title) continue;
    await pool.query(
      `INSERT IGNORE INTO blog_posts
       (slug, title, lead, category, excerpt, date_text, read_time, views_text, featured_image, content_html, faqs_json, seo_json, status, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.slug,
        p.title,
        p.lead || null,
        p.category || null,
        p.excerpt || p.lead || "",
        p.dateText || null,
        p.readTime || "5 min read",
        p.viewsText || "1 view",
        p.localFeaturedImage || null,
        p.contentHtml || "<p></p>",
        JSON.stringify(p.faqs || []),
        JSON.stringify(p.seo || {}),
        p.status === "draft" ? "draft" : "published",
        i,
      ]
    );
  }
}

export async function getAllBlogsAdmin(): Promise<AdminBlogRow[]> {
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      await seedBlogsToMysqlIfEmpty(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT * FROM blog_posts ORDER BY sort_order ASC, id DESC"
      );
      return rows.map((r) => ({
        id: Number(r.id),
        slug: String(r.slug),
        title: String(r.title),
        lead: r.lead ? String(r.lead) : null,
        category: r.category ? String(r.category) : null,
        excerpt: r.excerpt ? String(r.excerpt) : "",
        dateText: r.date_text ? String(r.date_text) : null,
        readTime: r.read_time ? String(r.read_time) : null,
        viewsText: r.views_text ? String(r.views_text) : null,
        localFeaturedImage: r.featured_image ? String(r.featured_image) : null,
        contentHtml: String(r.content_html || ""),
        faqs: parseJsonSafe<BlogPostRecord["faqs"]>(r.faqs_json, []),
        seo: parseJsonSafe<BlogPostRecord["seo"]>(r.seo_json, {}),
        status: (String(r.status || "published") === "draft" ? "draft" : "published"),
      }));
    } catch (err) {
      console.warn("[adminStore] Falling back to blog-posts.json:", (err as Error).message);
    }
  }

  const list = await readJsonFile<Array<BlogPostRecord & { id?: number | string; status?: string }>>(
    BLOGS_JSON_PATH,
    []
  );
  return list.map((p, idx) => ({
    ...p,
    id: p.id ?? p.slug ?? idx,
    status: p.status === "draft" ? "draft" : "published",
  }));
}

export async function getBlogByIdOrSlugAdmin(idOrSlug: string): Promise<AdminBlogRow | null> {
  const target = decodeURIComponent(idOrSlug).trim();
  const list = await getAllBlogsAdmin();
  return list.find((b) => String(b.id) === target || b.slug === target) || null;
}

export async function createBlogPost(input: AdminBlogInput): Promise<AdminBlogRow> {
  const cleanSlug = input.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!cleanSlug) {
    throw new Error("A valid URL slug is required.");
  }
  const dateText =
    input.dateText ||
    new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const seoObj = buildSeoJsonObject({ ...input, slug: cleanSlug });
  const faqs = (input.faqs || []).filter((f) => f.question.trim() && f.answer.trim());
  const status = input.status === "draft" ? "draft" : "published";

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    const [res] = await pool.query<ResultSetHeader>(
      `INSERT INTO blog_posts
       (slug, title, lead, category, excerpt, date_text, read_time, views_text, featured_image, content_html, faqs_json, seo_json, status, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, -1)`,
      [
        cleanSlug,
        input.title.trim(),
        input.lead || null,
        input.category || null,
        input.excerpt || input.lead || "",
        dateText,
        input.readTime || "5 min read",
        "1 view",
        input.featuredImage || null,
        input.contentHtml,
        JSON.stringify(faqs),
        JSON.stringify(seoObj),
        status,
      ]
    );
    return {
      id: res.insertId,
      slug: cleanSlug,
      title: input.title.trim(),
      lead: input.lead || null,
      category: input.category || null,
      excerpt: input.excerpt || input.lead || "",
      dateText,
      readTime: input.readTime || "5 min read",
      viewsText: "1 view",
      localFeaturedImage: input.featuredImage || null,
      contentHtml: input.contentHtml,
      faqs,
      seo: seoObj,
      status,
    };
  }

  const list = await readJsonFile<Array<Record<string, unknown>>>(BLOGS_JSON_PATH, []);
  if (list.some((b) => b.slug === cleanSlug)) {
    throw new Error("A blog post with this slug already exists.");
  }
  const newPost: AdminBlogRow = {
    id: cleanSlug,
    slug: cleanSlug,
    title: input.title.trim(),
    lead: input.lead || null,
    category: input.category || null,
    excerpt: input.excerpt || input.lead || "",
    dateText,
    readTime: input.readTime || "5 min read",
    viewsText: "1 view",
    localFeaturedImage: input.featuredImage || null,
    contentHtml: input.contentHtml,
    faqs,
    seo: seoObj,
    status,
  };
  list.unshift(newPost as unknown as Record<string, unknown>);
  await writeJsonFile(BLOGS_JSON_PATH, list);
  return newPost;
}

export async function updateBlogPost(idOrSlug: string, input: AdminBlogInput): Promise<AdminBlogRow> {
  const target = decodeURIComponent(idOrSlug).trim();
  const cleanSlug = input.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!cleanSlug) {
    throw new Error("A valid URL slug is required.");
  }
  const seoObj = buildSeoJsonObject({ ...input, slug: cleanSlug });
  const faqs = (input.faqs || []).filter((f) => f.question.trim() && f.answer.trim());
  const status = input.status === "draft" ? "draft" : "published";

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await seedBlogsToMysqlIfEmpty(pool);
    const existing = await getBlogByIdOrSlugAdmin(target);
    if (!existing) throw new Error("Blog post not found.");
    await pool.query(
      `UPDATE blog_posts
       SET slug = ?, title = ?, lead = ?, category = ?, excerpt = ?, date_text = ?, read_time = ?,
           featured_image = ?, content_html = ?, faqs_json = ?, seo_json = ?, status = ?
       WHERE id = ?`,
      [
        cleanSlug,
        input.title.trim(),
        input.lead || null,
        input.category || null,
        input.excerpt || input.lead || "",
        input.dateText || existing.dateText || null,
        input.readTime || existing.readTime || "5 min read",
        input.featuredImage || null,
        input.contentHtml,
        JSON.stringify(faqs),
        JSON.stringify(seoObj),
        status,
        existing.id,
      ]
    );
    return (await getBlogByIdOrSlugAdmin(String(existing.id)))!;
  }

  const list = await readJsonFile<Array<Record<string, unknown>>>(BLOGS_JSON_PATH, []);
  const idx = list.findIndex((b) => String(b.id) === target || b.slug === target);
  if (idx === -1) throw new Error("Blog post not found.");
  if (list.some((b, i) => i !== idx && b.slug === cleanSlug)) {
    throw new Error("Another blog post already uses this slug.");
  }
  const current = list[idx];
  const updated: AdminBlogRow = {
    ...(current as unknown as AdminBlogRow),
    id: cleanSlug,
    slug: cleanSlug,
    title: input.title.trim(),
    lead: input.lead || null,
    category: input.category || null,
    excerpt: input.excerpt || input.lead || "",
    dateText: input.dateText || (current.dateText as string | null) || null,
    readTime: input.readTime || (current.readTime as string | null) || "5 min read",
    localFeaturedImage: input.featuredImage || null,
    contentHtml: input.contentHtml,
    faqs,
    seo: seoObj,
    status,
  };
  list[idx] = updated as unknown as Record<string, unknown>;
  await writeJsonFile(BLOGS_JSON_PATH, list);
  return updated;
}

export async function deleteBlogPost(idOrSlug: string): Promise<void> {
  const target = decodeURIComponent(idOrSlug).trim();
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await seedBlogsToMysqlIfEmpty(pool);
    await pool.query("DELETE FROM blog_posts WHERE id = ? OR slug = ?", [target, target]);
    return;
  }
  const list = await readJsonFile<Array<Record<string, unknown>>>(BLOGS_JSON_PATH, []);
  await writeJsonFile(
    BLOGS_JSON_PATH,
    list.filter((b) => String(b.id) !== target && b.slug !== target)
  );
}

// ============================================================
// INQUIRIES & DASHBOARD STATS
// ============================================================

export async function getAdminDashboardData() {
  const blogs = await getAllBlogsAdmin();
  const seoPages = await getAllPageSeo();
  const scripts = await getGlobalScripts();

  const pool = getPool();
  const inquiries: Record<string, Array<Record<string, unknown>>> = {
    reservations: [],
    contact_messages: [],
    catering_inquiries: [],
    function_centre_inquiries: [],
    franchise_applications: [],
    newsletter_subscribers: [],
  };

  if (pool) {
    try {
      await ensureSubmissionTables(pool);
      for (const table of Object.keys(inquiries)) {
        const [rows] = await pool.query<RowDataPacket[]>(
          `SELECT * FROM \`${table}\` ORDER BY id DESC LIMIT 50`
        );
        inquiries[table] = rows as Array<Record<string, unknown>>;
      }
    } catch (err) {
      console.warn("[adminStore] Unable to load inquiries:", (err as Error).message);
    }
  }

  return {
    mysqlConnected: Boolean(pool),
    counts: {
      blogs: blogs.length,
      publishedBlogs: blogs.filter((b) => b.status === "published").length,
      seoPages: seoPages.length,
      reservations: inquiries.reservations.length,
      contacts: inquiries.contact_messages.length,
      catering: inquiries.catering_inquiries.length,
      functionCentre: inquiries.function_centre_inquiries.length,
      franchise: inquiries.franchise_applications.length,
      subscribers: inquiries.newsletter_subscribers.length,
    },
    hasHeaderScripts: Boolean(scripts.global_header_scripts.trim()),
    hasFooterScripts: Boolean(scripts.global_footer_scripts.trim()),
    inquiries,
  };
}
