# Antera (`https://antera.com.au/`) — Next.js Migration Export

Fetched on `2026-12-18` for migrating `antera.com.au` into Next.js.

## Directory Structure

- `public/` — Ready to drop directly into a Next.js `public/` directory:
  - `public/robots.txt` & `public/sitemap.xml` — Original crawler & sitemap files.
  - `public/assets/` — **235 local static & media files** (0 failed) preserving original paths (`/assets/images/...`, `/assets/uploads/blog/...`, `/assets/uploads/products/...`, `/assets/svg/...`, `/assets/css/...`, `/assets/js/main.js`, `/assets/images/menu/Latest-menu.pdf`).
- `content/` — Structured JSON datasets ready for Next.js App Router (`generateMetadata`, static/dynamic routes, `sitemap.ts`, `redirects`):
  - `content/site-seo.json` — Master SEO index across all **67 crawled URLs** (`title`, `description`, `canonical`, `robots`, `h1`, `openGraph`, `twitter`, `jsonLdTypes`) plus `brokenOr404Urls` (11 URLs).
  - `content/menu.json` — **24 categories, 137 menu items** parsed from `/menu` (`name`, `description`, `isVeg`, `isSpicy`, `isBestSeller`, `badges`, `prices`, `image`, `localImage`, `imageAlt`).
  - `content/blog-posts.json` — **12 blog posts** with `slug`, `title`, `lead`, `meta`, `featuredImage`, `localFeaturedImage`, `contentHtml`, `contentText`, `faqs`, and per-post `seo` + `jsonLd`.
  - `content/gallery.json` — Gallery items from `/gallery`.
  - `content/navigation.json` — Header links, 24 mega-menu categories, footer links/text, WhatsApp URL, and Google Analytics ID (`G-J8919308CE`).
  - `content/redirects.json` — Observed `301` `.php` redirects (`/about.php` → `/about`, `/menu.php` → `/menu`, `/gallery.php` → `/gallery`, `/catering.php` → `/catering`, `/franchise.php` → `/franchise`, `/reservation.php` → `/reservation`) for `next.config.ts`.
  - `content/media-manifest.json` — Full inventory of all 235 downloaded local assets + 3 external assets (Cloudflare Turnstile, Google Fonts, Google Analytics gtag).
  - `content/sitemap-parsed.json` — Parsed `<url>` and `<image:loc>` entries from `sitemap.xml`.
  - `content/pages/*.json` — Per-page full extraction (SEO, JSON-LD, headings, sections, forms, links, media, stylesheets, scripts).
- `raw-html/` — Exact raw HTML responses for every crawled page (for visual/DOM parity reference).

## Core Routes (HTTP 200)

| Route | H1 | Forms / Special Features |
|---|---|---|
| `/` | Craving India? Savour Our Chef's Specials | Newsletter (`/ajax/subscribe.php`), Google Maps iframe, `Restaurant` + `FAQPage` JSON-LD |
| `/menu` | Our Menu | 24 categories, 137 dishes, filters (`?category=...`, `?filter=veg\|spicy\|best_seller`), PDF menu (`/assets/images/menu/Latest-menu.pdf`) |
| `/about` | Antera Riverstone: The Home Of Rich Indian Dishes in Sydney | `Restaurant` + `FAQPage` JSON-LD |
| `/gallery` | Our Gallery | Dish & venue photo gallery |
| `/catering` | Antera Catering | Catering inquiry form (`POST /catering`, 12 fields), `Restaurant` + `FAQPage` JSON-LD |
| `/function-centre` | Your Event, Our Menu – Types of Event We Cater To | Function inquiry form (`POST /function-centre`, 11 fields), `Restaurant` + `FAQPage` JSON-LD |
| `/franchise` | Bring Indian Flavors to Your City – An Ultimate Guide to Opening an Antera Franchise! | Franchise inquiry form (`POST /franchise`, 12 fields), `Restaurant` + `FAQPage` JSON-LD |
| `/contact` | Contact Us | Contact form (`POST /contact`, 9 fields), Google Maps iframe |
| `/reservation` | Reserve a Table | Reservation form (`POST /reservation`, 13 fields) |
| `/blog/` | Our Blog | Paginated blog index (`?cat=&page=1`, `?cat=&page=2`) + 12 `/blog/[slug]` posts |

## Migration Notes & SEO Findings Found on Live Site

1. **Stale Sitemap Menu URLs (404)**: `sitemap.xml` still lists 10 legacy `/menu?category=...` URLs (`starters`, `flame-grills`, `curries`, `biryanis`, `idli-dosa`, `indo-chinese`, `grand-feast`, `signature-combos`, `drinks`, `breads-sides`) that currently return **404**. The live working category slugs are the 24 categories listed in `content/menu.json` and `content/navigation.json`. Consider adding 301 redirects or cleaning up `sitemap.ts` in Next.js.
2. **Broken Internal Link (`/about-us`)**: At least one blog post (`indian-desserts-beyond-gulab-jamun-...`) links to `https://antera.com.au/about-us`, which returns **404** (the live page is `/about`). Add a 301 redirect `/about-us` → `/about` in `next.config.ts`.
3. **Blog Robots Meta**: Individual blog post pages currently output `<meta name="robots" content="noindex, follow">` even though they are listed in `sitemap.xml` — verify whether you want `index, follow` after migrating to Next.js.
4. **Forms & Spam Protection**: Five pages (`catering`, `function-centre`, `franchise`, `contact`, `reservation`) plus the footer newsletter (`/ajax/subscribe.php`) submit `POST` requests and load Cloudflare Turnstile (`https://challenges.cloudflare.com/turnstile/v0/api.js`), so you will need Next.js Route Handlers / Server Actions for those endpoints.
5. **External Ordering Links**: `ONLINE ORDER` buttons link externally to `https://orderonline-antera.twirll.com/order-online/menu` and `https://antera.fly-pos.com/order-online/antera/menu`.
