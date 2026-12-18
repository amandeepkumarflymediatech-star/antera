import fs from "node:fs/promises";
import path from "node:path";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import {
  ABOUT_FAQS,
  CATERING_FAQS,
  FRANCHISE_FAQS,
  FUNCTION_CENTRE_FAQS,
  HOME_FAQS,
} from "@/data/site";
import { ensureAdminTables, getPool } from "./db";
import {
  buildDefaultFaqSection,
  FAQ_PAGE_OPTIONS,
  type FaqSectionConfig,
} from "./faqConfig";

const FAQS_JSON_PATH = path.resolve(process.cwd(), "content", "faqs.json");
const SETTINGS_JSON_PATH = path.resolve(process.cwd(), "content", "site-settings.json");

export { FAQ_PAGE_OPTIONS, buildDefaultFaqSection, type FaqSectionConfig };
export type FaqPageKey = string;

export interface FaqRecord {
  id: number | string;
  pageKey: string;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
}

function buildDefaultSeedFaqs(): FaqRecord[] {
  const groups: Array<{ pageKey: string; list: Array<{ question: string; answer: string }> }> = [
    { pageKey: "home", list: HOME_FAQS },
    { pageKey: "about", list: ABOUT_FAQS },
    { pageKey: "catering", list: CATERING_FAQS },
    { pageKey: "function-centre", list: FUNCTION_CENTRE_FAQS },
    { pageKey: "franchise", list: FRANCHISE_FAQS },
  ];

  const rows: FaqRecord[] = [];
  let counter = 1;
  for (const grp of groups) {
    grp.list.forEach((item, idx) => {
      rows.push({
        id: `faq-${counter++}`,
        pageKey: grp.pageKey,
        question: item.question,
        answer: item.answer,
        sortOrder: idx,
        isActive: true,
      });
    });
  }
  return rows;
}

async function readOrSeedFaqsJson(): Promise<FaqRecord[]> {
  try {
    const raw = await fs.readFile(FAQS_JSON_PATH, "utf8");
    const parsed = JSON.parse(raw) as FaqRecord[];
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // seed below
  }
  const seeded = buildDefaultSeedFaqs();
  await fs.mkdir(path.dirname(FAQS_JSON_PATH), { recursive: true });
  await fs.writeFile(FAQS_JSON_PATH, JSON.stringify(seeded, null, 2), "utf8");
  return seeded;
}

async function writeFaqsJson(list: FaqRecord[]): Promise<void> {
  await fs.mkdir(path.dirname(FAQS_JSON_PATH), { recursive: true });
  await fs.writeFile(FAQS_JSON_PATH, JSON.stringify(list, null, 2), "utf8");
}

async function seedFaqsToMysqlIfEmpty(pool: NonNullable<ReturnType<typeof getPool>>) {
  const [cntRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM page_faqs");
  if (Number(cntRows[0]?.cnt || 0) > 0) return;

  const initial = await readOrSeedFaqsJson();
  for (const item of initial) {
    await pool.query(
      "INSERT INTO page_faqs (page_key, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, ?)",
      [item.pageKey, item.question, item.answer, item.sortOrder, item.isActive ? 1 : 0]
    );
  }
}

export async function getAllFaqsAdmin(pageKey?: string): Promise<FaqRecord[]> {
  const filterKey = pageKey && pageKey !== "all" ? pageKey.trim() : null;
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      await seedFaqsToMysqlIfEmpty(pool);
      const [rows] = filterKey
        ? await pool.query<RowDataPacket[]>(
            "SELECT * FROM page_faqs WHERE page_key = ? ORDER BY sort_order ASC, id ASC",
            [filterKey]
          )
        : await pool.query<RowDataPacket[]>(
            "SELECT * FROM page_faqs ORDER BY page_key ASC, sort_order ASC, id ASC"
          );
      return rows.map((r) => ({
        id: Number(r.id),
        pageKey: String(r.page_key),
        question: String(r.question),
        answer: String(r.answer),
        sortOrder: Number(r.sort_order || 0),
        isActive: Boolean(r.is_active),
      }));
    } catch (err) {
      console.warn("[faqStore] Falling back to faqs.json:", (err as Error).message);
    }
  }

  const list = await readOrSeedFaqsJson();
  const filtered = filterKey ? list.filter((f) => f.pageKey === filterKey) : list;
  return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAllFaqSections(): Promise<Record<string, FaqSectionConfig>> {
  const base: Record<string, FaqSectionConfig> = {};
  for (const opt of FAQ_PAGE_OPTIONS) {
    base[opt.key] = buildDefaultFaqSection(opt.key);
  }

  let stored: Record<string, Partial<FaqSectionConfig>> = {};
  const pool = getPool();
  if (pool) {
    try {
      await ensureAdminTables(pool);
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT setting_value FROM site_settings WHERE setting_key = 'faq_sections' LIMIT 1"
      );
      if (rows.length > 0 && rows[0].setting_value) {
        stored = JSON.parse(String(rows[0].setting_value)) as Record<string, Partial<FaqSectionConfig>>;
      }
    } catch {
      // fallback
    }
  } else {
    try {
      const raw = await fs.readFile(SETTINGS_JSON_PATH, "utf8");
      const json = JSON.parse(raw) as { faq_sections?: Record<string, Partial<FaqSectionConfig>> };
      stored = json.faq_sections || {};
    } catch {
      // none yet
    }
  }

  for (const [k, v] of Object.entries(stored)) {
    const def = base[k] || buildDefaultFaqSection(k);
    base[k] = {
      ...def,
      ...v,
      pageKey: k,
      enabled: v.enabled !== undefined ? Boolean(v.enabled) : def.enabled,
    };
  }
  return base;
}

export async function saveFaqSection(input: FaqSectionConfig): Promise<Record<string, FaqSectionConfig>> {
  const key = input.pageKey.trim().toLowerCase();
  if (!key) throw new Error("Page key is required.");
  const sections = await getAllFaqSections();
  const def = buildDefaultFaqSection(key);
  sections[key] = {
    pageKey: key,
    enabled: Boolean(input.enabled),
    subtitle: input.subtitle?.trim() || def.subtitle,
    title: input.title?.trim() || def.title,
    description: typeof input.description === "string" ? input.description.trim() : def.description,
  };

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await pool.query(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES ('faq_sections', ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [JSON.stringify(sections)]
    );
    return sections;
  }

  let existing: Record<string, unknown> = {};
  try {
    existing = JSON.parse(await fs.readFile(SETTINGS_JSON_PATH, "utf8")) as Record<string, unknown>;
  } catch {
    // create new
  }
  existing.faq_sections = sections;
  await fs.mkdir(path.dirname(SETTINGS_JSON_PATH), { recursive: true });
  await fs.writeFile(SETTINGS_JSON_PATH, JSON.stringify(existing, null, 2), "utf8");
  return sections;
}

export async function getFaqSection(pageKey: string): Promise<{
  section: FaqSectionConfig;
  items: Array<{ question: string; answer: string }>;
}> {
  const [sections, list] = await Promise.all([getAllFaqSections(), getAllFaqsAdmin(pageKey)]);
  const section = sections[pageKey] || buildDefaultFaqSection(pageKey);
  if (!section.enabled) {
    return { section, items: [] };
  }
  return {
    section,
    items: list.filter((f) => f.isActive).map((f) => ({ question: f.question, answer: f.answer })),
  };
}

export async function getFaqsByPage(
  pageKey: string
): Promise<Array<{ question: string; answer: string }>> {
  const res = await getFaqSection(pageKey);
  return res.items;
}

export async function createFaq(input: {
  pageKey: string;
  question: string;
  answer: string;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<FaqRecord> {
  const pageKey = input.pageKey.trim().toLowerCase();
  const question = input.question.trim();
  const answer = input.answer.trim();
  if (!pageKey || !question || !answer) {
    throw new Error("Page, question, and answer are required.");
  }
  const sortOrder = Number(input.sortOrder ?? 0) || 0;
  const isActive = input.isActive !== false;

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await seedFaqsToMysqlIfEmpty(pool);
    const [res] = await pool.query<ResultSetHeader>(
      "INSERT INTO page_faqs (page_key, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, ?)",
      [pageKey, question, answer, sortOrder, isActive ? 1 : 0]
    );
    return { id: res.insertId, pageKey, question, answer, sortOrder, isActive };
  }

  const list = await readOrSeedFaqsJson();
  const created: FaqRecord = {
    id: `faq-${Date.now()}`,
    pageKey,
    question,
    answer,
    sortOrder,
    isActive,
  };
  list.unshift(created);
  await writeFaqsJson(list);
  return created;
}

export async function updateFaq(
  id: string | number,
  input: {
    pageKey: string;
    question: string;
    answer: string;
    sortOrder?: number;
    isActive?: boolean;
  }
): Promise<FaqRecord> {
  const pageKey = input.pageKey.trim().toLowerCase();
  const question = input.question.trim();
  const answer = input.answer.trim();
  if (!pageKey || !question || !answer) {
    throw new Error("Page, question, and answer are required.");
  }
  const sortOrder = Number(input.sortOrder ?? 0) || 0;
  const isActive = input.isActive !== false;

  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await seedFaqsToMysqlIfEmpty(pool);
    await pool.query(
      "UPDATE page_faqs SET page_key = ?, question = ?, answer = ?, sort_order = ?, is_active = ? WHERE id = ?",
      [pageKey, question, answer, sortOrder, isActive ? 1 : 0, Number(id)]
    );
    return { id: Number(id), pageKey, question, answer, sortOrder, isActive };
  }

  const list = await readOrSeedFaqsJson();
  const idx = list.findIndex((f) => String(f.id) === String(id));
  if (idx === -1) throw new Error("FAQ item not found.");
  list[idx] = { id: list[idx].id, pageKey, question, answer, sortOrder, isActive };
  await writeFaqsJson(list);
  return list[idx];
}

export async function deleteFaq(id: string | number): Promise<void> {
  const pool = getPool();
  if (pool) {
    await ensureAdminTables(pool);
    await seedFaqsToMysqlIfEmpty(pool);
    await pool.query("DELETE FROM page_faqs WHERE id = ?", [Number(id)]);
    return;
  }
  const list = await readOrSeedFaqsJson();
  await writeFaqsJson(list.filter((f) => String(f.id) !== String(id)));
}
