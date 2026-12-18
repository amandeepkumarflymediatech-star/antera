import fs from "node:fs";
import path from "node:path";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { ensureSubmissionTables, getPool } from "./db";
import type { MenuCategory, MenuItem } from "@/components/MenuClient";
import type { GalleryItem } from "@/components/GalleryClient";

export interface BlogPostRecord {
  slug: string;
  url?: string;
  title: string;
  lead: string | null;
  category: string | null;
  excerpt: string;
  dateText: string | null;
  readTime: string | null;
  viewsText: string | null;
  featuredImage?: string | null;
  localFeaturedImage: string | null;
  contentHtml: string;
  faqs: Array<{ question: string; answer: string; answerHtml?: string }>;
  seo?: {
    title?: string;
    description?: string | null;
    openGraph?: Record<string, string>;
    jsonLd?: Array<Record<string, unknown>>;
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

export async function saveInquiryToDb(
  formType: string,
  payload: Record<string, string>
): Promise<{ saved: boolean; insertId?: number; reason?: string }> {
  const pool = getPool();
  if (!pool) {
    console.warn(
      `[db] MYSQL_HOST / DATABASE_URL not configured; skipping database save for "${formType}".`
    );
    return { saved: false, reason: "mysql_not_configured" };
  }

  await ensureSubmissionTables(pool);

  switch (formType) {
    case "reservation": {
      const [res] = await pool.query<ResultSetHeader>(
        `INSERT INTO reservations
         (name, phone, email, branch, reservation_date, reservation_time, guests, occasion, requests)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          payload.name || "",
          payload.phone || "",
          payload.email || null,
          payload.branch || "Riverstone",
          payload.date || "",
          payload.time || "",
          parseInt(payload.guests || "2", 10) || 2,
          payload.occasion || null,
          payload.requests || null,
        ]
      );
      return { saved: true, insertId: res.insertId };
    }
    case "contact": {
      const [res] = await pool.query<ResultSetHeader>(
        `INSERT INTO contact_messages (name, phone, email, branch, message)
         VALUES (?, ?, ?, ?, ?)`,
        [
          payload.name || "",
          payload.phone || null,
          payload.email || null,
          payload.branch || "Riverstone",
          payload.message || "",
        ]
      );
      return { saved: true, insertId: res.insertId };
    }
    case "catering": {
      const [res] = await pool.query<ResultSetHeader>(
        `INSERT INTO catering_inquiries
         (name, phone, email, event_date, event_type, guest_count, branch, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          payload.name || "",
          payload.phone || "",
          payload.email || null,
          payload.event_date || null,
          payload.event_type || null,
          payload.guest_count ? parseInt(payload.guest_count, 10) || null : null,
          payload.branch || "Riverstone",
          payload.message || null,
        ]
      );
      return { saved: true, insertId: res.insertId };
    }
    case "function-centre": {
      const [res] = await pool.query<ResultSetHeader>(
        `INSERT INTO function_centre_inquiries
         (name, phone, email, guest_count, event_date, event_type, message)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          payload.name || "",
          payload.phone || "",
          payload.email || null,
          parseInt(payload.guest_count || "40", 10) || 40,
          payload.event_date || "",
          payload.event_type || null,
          payload.message || null,
        ]
      );
      return { saved: true, insertId: res.insertId };
    }
    case "franchise": {
      const [res] = await pool.query<ResultSetHeader>(
        `INSERT INTO franchise_applications
         (name, phone, email, location, food_experience, message, consent)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          payload.name || "",
          payload.phone || "",
          payload.email || null,
          payload.location || null,
          payload.food_experience || null,
          payload.message || null,
          payload.consent ? 1 : 0,
        ]
      );
      return { saved: true, insertId: res.insertId };
    }
    case "newsletter": {
      const [res] = await pool.query<ResultSetHeader>(
        `INSERT INTO newsletter_subscribers (email) VALUES (?)
         ON DUPLICATE KEY UPDATE email = VALUES(email)`,
        [payload.email || ""]
      );
      return { saved: true, insertId: res.insertId };
    }
    default:
      return { saved: false, reason: `unknown_form_type:${formType}` };
  }
}

export async function getMenuCategories(): Promise<MenuCategory[]> {
  const pool = getPool();
  if (pool) {
    try {
      const [catRows] = await pool.query<RowDataPacket[]>(
        "SELECT id, slug, name, description FROM menu_categories ORDER BY sort_order ASC, id ASC"
      );
      if (catRows.length > 0) {
        const [itemRows] = await pool.query<RowDataPacket[]>(
          "SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC"
        );
        const byCat = new Map<number, MenuItem[]>();
        for (const r of itemRows) {
          const catId = Number(r.category_id);
          const list = byCat.get(catId) || [];
          list.push({
            name: String(r.name),
            description: String(r.description || ""),
            fullDescriptionNote: r.full_description_note ? String(r.full_description_note) : null,
            dataDescription: r.data_description ? String(r.data_description) : null,
            isVeg: Boolean(r.is_veg),
            isSpicy: Boolean(r.is_spicy),
            isBestSeller: Boolean(r.is_best_seller),
            badges: parseJsonSafe<string[]>(r.badges_json, []),
            prices: parseJsonSafe<Array<{ label: string; value: string }>>(r.prices_json, []),
            image: r.image_path ? `https://antera.com.au${r.image_path}` : null,
            localImage: r.image_path ? String(r.image_path) : null,
            imageAlt: r.image_alt ? String(r.image_alt) : String(r.name),
          });
          byCat.set(catId, list);
        }

        return catRows.map((c) => {
          const items = byCat.get(Number(c.id)) || [];
          return {
            id: `cat-${c.slug}`,
            name: String(c.name),
            description: c.description ? String(c.description) : null,
            itemCount: items.length,
            items,
          };
        });
      }
    } catch (err) {
      console.warn("[db] Falling back to content/menu.json:", (err as Error).message);
    }
  }
  const raw = fs.readFileSync(path.resolve(process.cwd(), "content/menu.json"), "utf8");
  return (JSON.parse(raw) as { categories: MenuCategory[] }).categories;
}

export async function getBlogPosts(): Promise<BlogPostRecord[]> {
  const pool = getPool();
  if (pool) {
    try {
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT * FROM blog_posts ORDER BY sort_order ASC, id DESC"
      );
      if (rows.length > 0) {
        return rows
          .filter((r) => !r.status || String(r.status) === "published")
          .map((r) => ({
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
          }));
      }
    } catch (err) {
      console.warn("[db] Falling back to content/blog-posts.json:", (err as Error).message);
    }
  }
  const raw = fs.readFileSync(path.resolve(process.cwd(), "content/blog-posts.json"), "utf8");
  const parsed = JSON.parse(raw) as Array<BlogPostRecord & { status?: string }>;
  return parsed.filter((p) => p.status !== "draft");
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostRecord | null> {
  const posts = await getBlogPosts();
  return posts.find((p) => p.slug === slug) || null;
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const pool = getPool();
  if (pool) {
    try {
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT src, alt, type FROM gallery_items ORDER BY sort_order ASC, id ASC"
      );
      if (rows.length > 0) {
        return rows.map((r) => ({
          src: String(r.src),
          alt: String(r.alt || ""),
          type: String(r.type || "food"),
        }));
      }
    } catch (err) {
      console.warn("[db] Falling back to content/gallery.json:", (err as Error).message);
    }
  }
  const raw = fs.readFileSync(path.resolve(process.cwd(), "content/gallery.json"), "utf8");
  return JSON.parse(raw) as GalleryItem[];
}
