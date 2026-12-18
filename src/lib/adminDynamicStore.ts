import fs from "node:fs/promises";
import path from "node:path";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { SITE } from "@/data/site";
import { ensureAdminTables, getPool } from "./db";
import type { MenuCategory, MenuItem } from "@/components/MenuClient";
import type { GalleryItem } from "@/components/GalleryClient";

const CONTENT_DIR = path.resolve(process.cwd(), "content");
const MENU_JSON_PATH = path.join(CONTENT_DIR, "menu.json");
const GALLERY_JSON_PATH = path.join(CONTENT_DIR, "gallery.json");
const SETTINGS_JSON_PATH = path.join(CONTENT_DIR, "site-settings.json");

export interface AdminMenuCategory {
  id: number | string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  items: AdminMenuItem[];
}

export interface AdminMenuItem extends MenuItem {
  id: number | string;
  categoryId: number | string;
  categorySlug: string;
  sortOrder: number;
}

export interface AdminGalleryRow extends GalleryItem {
  id: number | string;
  sortOrder: number;
}

export interface BusinessSettings {
  restaurantName: string;
  tagline: string;
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  address: string;
  weekdayHours: string;
  weekendHours: string;
  hoursNote: string;
  onlineOrderUrl: string;
  whatsappUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  gaId: string;
}

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  restaurantName: SITE.name,
  tagline: SITE.tagline,
  phonePrimary: SITE.phones[0].display,
  phoneSecondary: SITE.phones[1].display,
  email: SITE.email,
  address: SITE.address.formatted,
  weekdayHours: SITE.hours[0].time,
  weekendHours: SITE.hours[1].time,
  hoursNote: SITE.hoursNote,
  onlineOrderUrl: SITE.onlineOrderUrl,
  whatsappUrl: SITE.whatsappUrl,
  instagramUrl: SITE.socials.instagram,
  facebookUrl: SITE.socials.facebook,
  tiktokUrl: SITE.socials.tiktok,
  gaId: SITE.gaId,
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
// MENU CRUD (Categories & Items)
// ============================================================

export async function getMenuAdmin(): Promise<AdminMenuCategory[]> {
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [catRows] = await pool.query<RowDataPacket[]>(
        "SELECT * FROM menu_categories ORDER BY sort_order ASC, id ASC"
      );
      if (catRows.length > 0) {
        const [itemRows] = await pool.query<RowDataPacket[]>(
          "SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC"
        );
        const catSlugById = new Map<number, string>();
        for (const c of catRows) catSlugById.set(Number(c.id), String(c.slug));

        const byCat = new Map<number, AdminMenuItem[]>();
        for (const r of itemRows) {
          const cid = Number(r.category_id);
          const list = byCat.get(cid) || [];
          list.push({
            id: Number(r.id),
            categoryId: cid,
            categorySlug: catSlugById.get(cid) || "",
            sortOrder: Number(r.sort_order || 0),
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
          byCat.set(cid, list);
        }

        return catRows.map((c) => ({
          id: Number(c.id),
          slug: String(c.slug),
          name: String(c.name),
          description: c.description ? String(c.description) : null,
          sortOrder: Number(c.sort_order || 0),
          items: byCat.get(Number(c.id)) || [],
        }));
      }
    } catch (err) {
      console.warn("[adminDynamicStore] Falling back to menu.json:", (err as Error).message);
    }
  }

  const data = await readJsonFile<{ categories: MenuCategory[] }>(MENU_JSON_PATH, { categories: [] });
  return data.categories.map((cat, cIdx) => {
    const slug = (cat.id || "").replace(/^cat-/, "") || `cat-${cIdx}`;
    return {
      id: slug,
      slug,
      name: cat.name,
      description: cat.description,
      sortOrder: cIdx,
      items: cat.items.map((item, iIdx) => ({
        ...item,
        id: `${slug}::${iIdx}`,
        categoryId: slug,
        categorySlug: slug,
        sortOrder: iIdx,
      })),
    };
  });
}

export async function upsertMenuCategory(input: {
  id?: number | string;
  slug: string;
  name: string;
  description?: string | null;
  sortOrder?: number;
}) {
  const cleanSlug = input.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    if (input.id && Number(input.id)) {
      await pool.query(
        "UPDATE menu_categories SET slug = ?, name = ?, description = ?, sort_order = ? WHERE id = ?",
        [cleanSlug, input.name.trim(), input.description || null, input.sortOrder ?? 0, Number(input.id)]
      );
    } else {
      await pool.query(
        `INSERT INTO menu_categories (slug, name, description, sort_order)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), sort_order = VALUES(sort_order)`,
        [cleanSlug, input.name.trim(), input.description || null, input.sortOrder ?? 0]
      );
    }
    return;
  }

  const data = await readJsonFile<{ sourceUrl?: string; totalCategories?: number; totalItems?: number; categories: MenuCategory[] }>(
    MENU_JSON_PATH,
    { categories: [] }
  );
  const targetId = `cat-${cleanSlug}`;
  const idx = data.categories.findIndex((c) => c.id === targetId || c.id === `cat-${input.id}`);
  if (idx >= 0) {
    data.categories[idx].id = targetId;
    data.categories[idx].name = input.name.trim();
    data.categories[idx].description = input.description || null;
  } else {
    data.categories.push({
      id: targetId,
      name: input.name.trim(),
      description: input.description || null,
      itemCount: 0,
      items: [],
    });
  }
  data.totalCategories = data.categories.length;
  await writeJsonFile(MENU_JSON_PATH, data);
}

export async function deleteMenuCategory(idOrSlug: string) {
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query("DELETE FROM menu_categories WHERE id = ? OR slug = ?", [idOrSlug, idOrSlug]);
    return;
  }
  const data = await readJsonFile<{ totalCategories?: number; totalItems?: number; categories: MenuCategory[] }>(
    MENU_JSON_PATH,
    { categories: [] }
  );
  data.categories = data.categories.filter((c) => c.id !== `cat-${idOrSlug}` && c.id !== idOrSlug);
  data.totalCategories = data.categories.length;
  data.totalItems = data.categories.reduce((acc, c) => acc + c.items.length, 0);
  await writeJsonFile(MENU_JSON_PATH, data);
}

export async function upsertMenuItem(input: {
  id?: number | string;
  categorySlug: string;
  name: string;
  description: string;
  fullDescriptionNote?: string | null;
  isVeg: boolean;
  isSpicy: boolean;
  isBestSeller: boolean;
  prices: Array<{ label: string; value: string }>;
  localImage?: string | null;
  sortOrder?: number;
}) {
  const badges: string[] = [input.isVeg ? "VEG" : "NON-VEG"];
  if (input.isSpicy) badges.push("🌶🌶🌶");
  const prices = input.prices.filter((p) => p.value.trim());

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    const [cats] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM menu_categories WHERE slug = ? LIMIT 1",
      [input.categorySlug]
    );
    if (cats.length === 0) throw new Error("Category not found.");
    const categoryId = Number(cats[0].id);

    if (input.id && Number(input.id)) {
      await pool.query(
        `UPDATE menu_items
         SET category_id = ?, name = ?, description = ?, full_description_note = ?, data_description = ?,
             is_veg = ?, is_spicy = ?, is_best_seller = ?, badges_json = ?, prices_json = ?,
             image_path = ?, image_alt = ?, sort_order = ?
         WHERE id = ?`,
        [
          categoryId,
          input.name.trim(),
          input.description.trim(),
          input.fullDescriptionNote || null,
          input.description.toLowerCase(),
          input.isVeg ? 1 : 0,
          input.isSpicy ? 1 : 0,
          input.isBestSeller ? 1 : 0,
          JSON.stringify(badges),
          JSON.stringify(prices),
          input.localImage || null,
          input.name.trim(),
          input.sortOrder ?? 0,
          Number(input.id),
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO menu_items
         (category_id, name, description, full_description_note, data_description, is_veg, is_spicy, is_best_seller, badges_json, prices_json, image_path, image_alt, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          categoryId,
          input.name.trim(),
          input.description.trim(),
          input.fullDescriptionNote || null,
          input.description.toLowerCase(),
          input.isVeg ? 1 : 0,
          input.isSpicy ? 1 : 0,
          input.isBestSeller ? 1 : 0,
          JSON.stringify(badges),
          JSON.stringify(prices),
          input.localImage || null,
          input.name.trim(),
          input.sortOrder ?? 0,
        ]
      );
    }
    return;
  }

  const data = await readJsonFile<{ totalCategories?: number; totalItems?: number; categories: MenuCategory[] }>(
    MENU_JSON_PATH,
    { categories: [] }
  );
  const cat = data.categories.find((c) => c.id === `cat-${input.categorySlug}`);
  if (!cat) throw new Error("Category not found.");

  const itemPayload: MenuItem = {
    name: input.name.trim(),
    description: input.description.trim(),
    fullDescriptionNote: input.fullDescriptionNote || null,
    dataDescription: input.description.toLowerCase(),
    isVeg: input.isVeg,
    isSpicy: input.isSpicy,
    isBestSeller: input.isBestSeller,
    badges,
    prices,
    image: input.localImage ? `https://antera.com.au${input.localImage}` : null,
    localImage: input.localImage || null,
    imageAlt: input.name.trim(),
  };

  if (typeof input.id === "string" && input.id.includes("::")) {
    const [oldSlug, idxStr] = input.id.split("::");
    const oldCat = data.categories.find((c) => c.id === `cat-${oldSlug}`);
    const idx = parseInt(idxStr, 10);
    if (oldCat && oldCat.id === cat.id && !Number.isNaN(idx) && oldCat.items[idx]) {
      oldCat.items[idx] = itemPayload;
    } else {
      if (oldCat && !Number.isNaN(idx)) {
        oldCat.items.splice(idx, 1);
        oldCat.itemCount = oldCat.items.length;
      }
      cat.items.push(itemPayload);
    }
  } else {
    cat.items.push(itemPayload);
  }
  cat.itemCount = cat.items.length;
  data.totalItems = data.categories.reduce((acc, c) => acc + c.items.length, 0);
  await writeJsonFile(MENU_JSON_PATH, data);
}

export async function deleteMenuItem(id: string) {
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query("DELETE FROM menu_items WHERE id = ?", [Number(id)]);
    return;
  }

  const data = await readJsonFile<{ totalItems?: number; categories: MenuCategory[] }>(
    MENU_JSON_PATH,
    { categories: [] }
  );
  if (id.includes("::")) {
    const [slug, idxStr] = id.split("::");
    const cat = data.categories.find((c) => c.id === `cat-${slug}`);
    const idx = parseInt(idxStr, 10);
    if (cat && !Number.isNaN(idx)) {
      cat.items.splice(idx, 1);
      cat.itemCount = cat.items.length;
    }
  }
  data.totalItems = data.categories.reduce((acc, c) => acc + c.items.length, 0);
  await writeJsonFile(MENU_JSON_PATH, data);
}

// ============================================================
// GALLERY CRUD
// ============================================================

export async function getGalleryAdmin(): Promise<AdminGalleryRow[]> {
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT * FROM gallery_items ORDER BY sort_order ASC, id DESC"
      );
      if (rows.length > 0) {
        return rows.map((r) => ({
          id: Number(r.id),
          src: String(r.src),
          alt: String(r.alt || ""),
          type: String(r.type || "food"),
          sortOrder: Number(r.sort_order || 0),
        }));
      }
    } catch (err) {
      console.warn("[adminDynamicStore] Falling back to gallery.json:", (err as Error).message);
    }
  }

  const list = await readJsonFile<GalleryItem[]>(GALLERY_JSON_PATH, []);
  return list.map((g, idx) => ({ ...g, id: idx, sortOrder: idx }));
}

export async function addGalleryItem(input: { src: string; alt: string; type: string }) {
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    const [res] = await pool.query<ResultSetHeader>(
      "INSERT INTO gallery_items (src, alt, type, sort_order) VALUES (?, ?, ?, -1)",
      [input.src.trim(), input.alt.trim(), input.type || "food"]
    );
    return { id: res.insertId, src: input.src.trim(), alt: input.alt.trim(), type: input.type || "food", sortOrder: -1 };
  }
  const list = await readJsonFile<GalleryItem[]>(GALLERY_JSON_PATH, []);
  const item: GalleryItem = { src: input.src.trim(), alt: input.alt.trim(), type: input.type || "food" };
  list.unshift(item);
  await writeJsonFile(GALLERY_JSON_PATH, list);
  return { ...item, id: 0, sortOrder: 0 };
}

export async function deleteGalleryItem(id: string) {
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query("DELETE FROM gallery_items WHERE id = ?", [Number(id)]);
    return;
  }
  const list = await readJsonFile<GalleryItem[]>(GALLERY_JSON_PATH, []);
  const idx = parseInt(id, 10);
  if (!Number.isNaN(idx) && idx >= 0 && idx < list.length) {
    list.splice(idx, 1);
    await writeJsonFile(GALLERY_JSON_PATH, list);
  }
}

// ============================================================
// BUSINESS SETTINGS
// ============================================================

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT setting_value FROM site_settings WHERE setting_key = 'business_settings' LIMIT 1"
      );
      if (rows.length > 0 && rows[0].setting_value) {
        return { ...DEFAULT_BUSINESS_SETTINGS, ...parseJsonSafe<Partial<BusinessSettings>>(rows[0].setting_value, {}) };
      }
    } catch {
      // fallback
    }
  }
  const file = await readJsonFile<{ business_settings?: Partial<BusinessSettings> }>(SETTINGS_JSON_PATH, {});
  return { ...DEFAULT_BUSINESS_SETTINGS, ...(file.business_settings || {}) };
}

export async function saveBusinessSettings(settings: BusinessSettings): Promise<BusinessSettings> {
  const merged = { ...DEFAULT_BUSINESS_SETTINGS, ...settings };
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES ('business_settings', ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [JSON.stringify(merged)]
    );
    return merged;
  }
  const existing = await readJsonFile<Record<string, unknown>>(SETTINGS_JSON_PATH, {});
  existing.business_settings = merged;
  await writeJsonFile(SETTINGS_JSON_PATH, existing);
  return merged;
}
