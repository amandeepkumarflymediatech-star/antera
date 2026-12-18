import mysql, { type Pool } from "mysql2/promise";

declare global {
  var __anteraMysqlPool: Pool | undefined;
  var __anteraMysqlSchemaReady: Promise<void> | undefined;
  var __anteraMysqlAdminSchemaReady: Promise<void> | undefined;
}

export function isMysqlConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL || process.env.MYSQL_HOST);
}

export function getPool(): Pool | null {
  if (!isMysqlConfigured()) {
    return null;
  }

  if (globalThis.__anteraMysqlPool) {
    return globalThis.__anteraMysqlPool;
  }

  const pool = process.env.DATABASE_URL
    ? mysql.createPool(process.env.DATABASE_URL)
    : mysql.createPool({
        host: process.env.MYSQL_HOST || "127.0.0.1",
        port: parseInt(process.env.MYSQL_PORT || "3306", 10),
        user: process.env.MYSQL_USER || "root",
        password: process.env.MYSQL_PASSWORD || "",
        database: process.env.MYSQL_DATABASE || "antera",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });

  globalThis.__anteraMysqlPool = pool;
  return pool;
}

const SUBMISSION_TABLES_DDL = [
  `CREATE TABLE IF NOT EXISTS \`reservations\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`name\` VARCHAR(160) NOT NULL,
    \`phone\` VARCHAR(60) NOT NULL,
    \`email\` VARCHAR(180) NULL,
    \`branch\` VARCHAR(100) NOT NULL DEFAULT 'Riverstone',
    \`reservation_date\` VARCHAR(30) NOT NULL,
    \`reservation_time\` VARCHAR(30) NOT NULL,
    \`guests\` INT NOT NULL DEFAULT 2,
    \`occasion\` VARCHAR(100) NULL,
    \`requests\` TEXT NULL,
    \`status\` VARCHAR(30) NOT NULL DEFAULT 'new',
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_reservations_date\` (\`reservation_date\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`contact_messages\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`name\` VARCHAR(160) NOT NULL,
    \`phone\` VARCHAR(60) NULL,
    \`email\` VARCHAR(180) NULL,
    \`branch\` VARCHAR(100) NOT NULL DEFAULT 'Riverstone',
    \`message\` TEXT NOT NULL,
    \`status\` VARCHAR(30) NOT NULL DEFAULT 'new',
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`catering_inquiries\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`name\` VARCHAR(160) NOT NULL,
    \`phone\` VARCHAR(60) NOT NULL,
    \`email\` VARCHAR(180) NULL,
    \`event_date\` VARCHAR(30) NULL,
    \`event_type\` VARCHAR(100) NULL,
    \`guest_count\` INT NULL,
    \`branch\` VARCHAR(100) NOT NULL DEFAULT 'Riverstone',
    \`message\` TEXT NULL,
    \`status\` VARCHAR(30) NOT NULL DEFAULT 'new',
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`function_centre_inquiries\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`name\` VARCHAR(160) NOT NULL,
    \`phone\` VARCHAR(60) NOT NULL,
    \`email\` VARCHAR(180) NULL,
    \`guest_count\` INT NOT NULL DEFAULT 40,
    \`event_date\` VARCHAR(30) NOT NULL,
    \`event_type\` VARCHAR(100) NULL,
    \`message\` TEXT NULL,
    \`status\` VARCHAR(30) NOT NULL DEFAULT 'new',
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`franchise_applications\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`name\` VARCHAR(160) NOT NULL,
    \`phone\` VARCHAR(60) NOT NULL,
    \`email\` VARCHAR(180) NULL,
    \`location\` VARCHAR(180) NULL,
    \`food_experience\` VARCHAR(20) NULL,
    \`message\` TEXT NULL,
    \`consent\` TINYINT(1) NOT NULL DEFAULT 1,
    \`status\` VARCHAR(30) NOT NULL DEFAULT 'new',
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`newsletter_subscribers\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`email\` VARCHAR(180) NOT NULL,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_newsletter_email\` (\`email\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function ensureSubmissionTables(pool: Pool): Promise<void> {
  if (!globalThis.__anteraMysqlSchemaReady) {
    globalThis.__anteraMysqlSchemaReady = (async () => {
      for (const ddl of SUBMISSION_TABLES_DDL) {
        await pool.query(ddl);
      }
    })().catch((err) => {
      globalThis.__anteraMysqlSchemaReady = undefined;
      throw err;
    });
  }
  await globalThis.__anteraMysqlSchemaReady;
}

const ADMIN_TABLES_DDL = [
  `CREATE TABLE IF NOT EXISTS \`blog_posts\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`slug\` VARCHAR(255) NOT NULL,
    \`title\` VARCHAR(300) NOT NULL,
    \`lead\` TEXT NULL,
    \`category\` VARCHAR(120) NULL,
    \`excerpt\` TEXT NULL,
    \`date_text\` VARCHAR(60) NULL,
    \`read_time\` VARCHAR(60) NULL,
    \`views_text\` VARCHAR(60) NULL,
    \`featured_image\` VARCHAR(255) NULL,
    \`content_html\` LONGTEXT NOT NULL,
    \`faqs_json\` JSON NOT NULL,
    \`seo_json\` JSON NOT NULL,
    \`status\` VARCHAR(20) NOT NULL DEFAULT 'published',
    \`sort_order\` INT NOT NULL DEFAULT 0,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_blog_posts_slug\` (\`slug\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`page_seo\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`route_path\` VARCHAR(255) NOT NULL,
    \`title\` VARCHAR(300) NOT NULL,
    \`description\` TEXT NULL,
    \`keywords\` TEXT NULL,
    \`robots\` VARCHAR(100) NOT NULL DEFAULT 'index, follow',
    \`canonical_url\` VARCHAR(255) NULL,
    \`og_title\` VARCHAR(300) NULL,
    \`og_description\` TEXT NULL,
    \`og_image\` VARCHAR(255) NULL,
    \`twitter_card\` VARCHAR(60) NULL,
    \`twitter_title\` VARCHAR(300) NULL,
    \`twitter_description\` TEXT NULL,
    \`twitter_image\` VARCHAR(255) NULL,
    \`json_ld\` LONGTEXT NULL,
    \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_page_seo_route\` (\`route_path\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`site_settings\` (
    \`setting_key\` VARCHAR(100) NOT NULL,
    \`setting_value\` LONGTEXT NULL,
    \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (\`setting_key\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`menu_categories\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`slug\` VARCHAR(120) NOT NULL,
    \`name\` VARCHAR(160) NOT NULL,
    \`description\` TEXT NULL,
    \`sort_order\` INT NOT NULL DEFAULT 0,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_menu_categories_slug\` (\`slug\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`menu_items\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`category_id\` INT UNSIGNED NOT NULL,
    \`name\` VARCHAR(220) NOT NULL,
    \`description\` TEXT NOT NULL,
    \`full_description_note\` TEXT NULL,
    \`data_description\` TEXT NULL,
    \`is_veg\` TINYINT(1) NOT NULL DEFAULT 0,
    \`is_spicy\` TINYINT(1) NOT NULL DEFAULT 0,
    \`is_best_seller\` TINYINT(1) NOT NULL DEFAULT 0,
    \`badges_json\` JSON NOT NULL,
    \`prices_json\` JSON NOT NULL,
    \`image_path\` VARCHAR(255) NULL,
    \`image_alt\` VARCHAR(255) NULL,
    \`sort_order\` INT NOT NULL DEFAULT 0,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_menu_items_category\` (\`category_id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`gallery_items\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`src\` VARCHAR(255) NOT NULL,
    \`alt\` VARCHAR(255) NOT NULL DEFAULT '',
    \`type\` VARCHAR(50) NOT NULL DEFAULT 'food',
    \`sort_order\` INT NOT NULL DEFAULT 0,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_gallery_items_type\` (\`type\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`page_faqs\` (
    \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`page_key\` VARCHAR(100) NOT NULL,
    \`question\` VARCHAR(500) NOT NULL,
    \`answer\` TEXT NOT NULL,
    \`sort_order\` INT NOT NULL DEFAULT 0,
    \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_page_faqs_key\` (\`page_key\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function ensureAdminTables(pool: Pool): Promise<void> {
  if (!globalThis.__anteraMysqlAdminSchemaReady) {
    globalThis.__anteraMysqlAdminSchemaReady = (async () => {
      for (const ddl of ADMIN_TABLES_DDL) {
        await pool.query(ddl);
      }
      // Ensure status column exists if blog_posts was created with older schema
      try {
        await pool.query(
          "ALTER TABLE `blog_posts` ADD COLUMN `status` VARCHAR(20) NOT NULL DEFAULT 'published'"
        );
      } catch {
        // Column already exists
      }
    })().catch((err) => {
      globalThis.__anteraMysqlAdminSchemaReady = undefined;
      throw err;
    });
  }
  await globalThis.__anteraMysqlAdminSchemaReady;
}
