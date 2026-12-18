import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

async function main() {
  const schemaPath = path.resolve(process.cwd(), "database/schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  const dbName = process.env.MYSQL_DATABASE || "antera";

  const conn = process.env.DATABASE_URL
    ? await mysql.createConnection({ uri: process.env.DATABASE_URL, multipleStatements: true })
    : await mysql.createConnection({
        host: process.env.MYSQL_HOST || "127.0.0.1",
        port: parseInt(process.env.MYSQL_PORT || "3306", 10),
        user: process.env.MYSQL_USER || "root",
        password: process.env.MYSQL_PASSWORD || "",
        multipleStatements: true,
      });

  try {
    // Adjust database name if MYSQL_DATABASE is customized
    const sqlWithDb = schemaSql
      .replace(/CREATE DATABASE IF NOT EXISTS `antera`/g, `CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
      .replace(/USE `antera`;/g, `USE \`${dbName}\`;`);

    await conn.query(sqlWithDb);
    console.log(`[seed] Schema applied to database "${dbName}".`);

    // 1. Seed menu categories and items
    const menuData = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "content/menu.json"), "utf8"));
    await conn.query("DELETE FROM menu_items");
    await conn.query("DELETE FROM menu_categories");

    let itemCount = 0;
    for (let i = 0; i < menuData.categories.length; i++) {
      const cat = menuData.categories[i];
      const slug = (cat.id || "").replace(/^cat-/, "") || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const [catRes] = await conn.query(
        "INSERT INTO menu_categories (slug, name, description, sort_order) VALUES (?, ?, ?, ?)",
        [slug, cat.name, cat.description || null, i]
      );
      const categoryId = catRes.insertId;

      for (let j = 0; j < cat.items.length; j++) {
        const item = cat.items[j];
        await conn.query(
          `INSERT INTO menu_items
           (category_id, name, description, full_description_note, data_description, is_veg, is_spicy, is_best_seller, badges_json, prices_json, image_path, image_alt, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            categoryId,
            item.name,
            item.description || "",
            item.fullDescriptionNote || null,
            item.dataDescription || null,
            item.isVeg ? 1 : 0,
            item.isSpicy ? 1 : 0,
            item.isBestSeller ? 1 : 0,
            JSON.stringify(item.badges || []),
            JSON.stringify(item.prices || []),
            item.localImage || null,
            item.imageAlt || item.name,
            j,
          ]
        );
        itemCount++;
      }
    }
    console.log(`[seed] Inserted ${menuData.categories.length} menu categories and ${itemCount} menu items.`);

    // 2. Seed blog posts
    const blogPosts = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "content/blog-posts.json"), "utf8"));
    await conn.query("DELETE FROM blog_posts");
    for (let i = 0; i < blogPosts.length; i++) {
      const p = blogPosts[i];
      await conn.query(
        `INSERT INTO blog_posts
         (slug, title, lead, category, excerpt, date_text, read_time, views_text, featured_image, content_html, faqs_json, seo_json, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.slug,
          p.title,
          p.lead || null,
          p.category || null,
          p.excerpt || null,
          p.dateText || null,
          p.readTime || null,
          p.viewsText || null,
          p.localFeaturedImage || null,
          p.contentHtml || "",
          JSON.stringify(p.faqs || []),
          JSON.stringify(p.seo || {}),
          i,
        ]
      );
    }
    console.log(`[seed] Inserted ${blogPosts.length} blog posts.`);

    // 3. Seed gallery items
    const galleryItems = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "content/gallery.json"), "utf8"));
    await conn.query("DELETE FROM gallery_items");
    for (let i = 0; i < galleryItems.length; i++) {
      const g = galleryItems[i];
      await conn.query(
        "INSERT INTO gallery_items (src, alt, type, sort_order) VALUES (?, ?, ?, ?)",
        [g.src, g.alt || "", g.type || "food", i]
      );
    }
    console.log(`[seed] Inserted ${galleryItems.length} gallery items.`);

    // 4. Seed page_seo from content/site-seo.json (core 200 pages)
    const siteSeo = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "content/site-seo.json"), "utf8"));
    const coreRoutes = new Set([
      "/", "/menu", "/about", "/gallery", "/catering",
      "/function-centre", "/franchise", "/contact", "/reservation", "/blog/"
    ]);
    let seoCount = 0;
    for (const p of siteSeo.pages || []) {
      if (p.status !== 200) continue;
      if (!coreRoutes.has(p.route) && !p.route.startsWith("/menu?category=")) continue;
      const normRoute = p.route === "/blog/" ? "/blog" : p.route;
      const og = p.openGraph || {};
      const tw = p.twitter || {};
      await conn.query(
        `INSERT INTO page_seo
         (route_path, title, description, robots, canonical_url, og_title, og_description, og_image, twitter_title, twitter_description, twitter_image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           description = VALUES(description),
           robots = VALUES(robots),
           canonical_url = VALUES(canonical_url),
           og_title = VALUES(og_title),
           og_description = VALUES(og_description),
           og_image = VALUES(og_image)`,
        [
          normRoute,
          p.title || "Antera Riverstone",
          p.description || null,
          p.robots || "index, follow",
          p.canonical || null,
          og["og:title"] || null,
          og["og:description"] || null,
          typeof og["og:image"] === "string" ? og["og:image"] : null,
          tw["twitter:title"] || null,
          tw["twitter:description"] || null,
          tw["twitter:image"] || null,
        ]
      );
      seoCount++;
    }
    console.log(`[seed] Seeded ${seoCount} page SEO records.`);

    // 5. Seed page_faqs if content/faqs.json exists
    const faqsPath = path.resolve(process.cwd(), "content/faqs.json");
    if (fs.existsSync(faqsPath)) {
      const faqs = JSON.parse(fs.readFileSync(faqsPath, "utf8"));
      await conn.query("DELETE FROM page_faqs");
      for (let i = 0; i < faqs.length; i++) {
        const f = faqs[i];
        await conn.query(
          "INSERT INTO page_faqs (page_key, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, ?)",
          [f.pageKey, f.question, f.answer, f.sortOrder ?? i, f.isActive !== false ? 1 : 0]
        );
      }
      console.log(`[seed] Inserted ${faqs.length} page FAQ items.`);
    }

    // 6. Seed default site_settings keys if absent
    for (const key of ["global_header_scripts", "global_footer_scripts"]) {
      await conn.query(
        "INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, '')",
        [key]
      );
    }
    console.log("[seed] Done!");
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("[seed] Failed:", err.message);
  process.exit(1);
});
