"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AdminPagination, usePagination } from "./AdminPagination";

export interface DashboardBlogSummary {
  id: string | number;
  title: string;
  slug: string;
  category: string | null;
  status: string;
}

export interface DashboardCategorySummary {
  slug: string;
  name: string;
  count: number;
}

export interface DashboardSeoSummary {
  route_path: string;
  title: string;
  robots: string;
}

export function DashboardClient({
  mysqlConnected,
  counts,
  hasHeaderScripts,
  hasFooterScripts,
  blogs,
  categories,
  seoPages,
}: {
  mysqlConnected: boolean;
  counts: {
    blogs: number;
    publishedBlogs: number;
    seoPages: number;
    reservations: number;
    contacts: number;
    catering: number;
    functionCentre: number;
    franchise: number;
    subscribers: number;
    totalDishes: number;
    totalCategories: number;
    totalGallery: number;
  };
  hasHeaderScripts: boolean;
  hasFooterScripts: boolean;
  blogs: DashboardBlogSummary[];
  categories: DashboardCategorySummary[];
  seoPages: DashboardSeoSummary[];
}) {
  const [tab, setTab] = useState<"categories" | "blogs" | "seo">("categories");

  const catPager = usePagination(categories, 4);
  const blogPager = usePagination(blogs, 4);
  const seoPager = usePagination(seoPages, 4);

  const totalLeads = useMemo(
    () =>
      counts.reservations +
      counts.contacts +
      counts.catering +
      counts.functionCentre +
      counts.franchise,
    [counts]
  );

  return (
    <>
      <div className={`adm-status-banner${mysqlConnected ? " ok" : ""}`}>
        <div>
          <strong>DB:</strong>{" "}
          {mysqlConnected
            ? "Connected to MySQL"
            : "Local JSON Fallback Active (.env.local sets MySQL)"}
          {" · "}
          <span>
            Scripts: Head ({hasHeaderScripts ? "Active" : "Empty"}) / Footer (
            {hasFooterScripts ? "Active" : "Empty"})
          </span>
        </div>
        <div className="adm-toolbar-actions">
          <Link href="/admin/blogs/new" className="adm-btn adm-btn-primary adm-btn-sm">
            + New Blog
          </Link>
          <Link href="/admin/menu" className="adm-btn adm-btn-gold adm-btn-sm">
            + Dish
          </Link>
          <Link href="/admin/crawl" className="adm-btn adm-btn-ghost adm-btn-sm">
            Sitemap / Robots / LLMs
          </Link>
        </div>
      </div>

      <div className="adm-kpi-grid">
        <Link href="/admin/menu" className="adm-kpi">
          <div>
            <div className="adm-kpi-label">Menu Catalog</div>
            <div className="adm-kpi-val">{counts.totalDishes}</div>
            <div className="adm-kpi-sub">{counts.totalCategories} categories</div>
          </div>
          <div className="adm-kpi-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19h16M4 15h16M12 3a8 8 0 0 0-8 8h16a8 8 0 0 0-8-8z" />
            </svg>
          </div>
        </Link>

        <Link href="/admin/gallery" className="adm-kpi">
          <div>
            <div className="adm-kpi-label">Gallery Photos</div>
            <div className="adm-kpi-val">{counts.totalGallery}</div>
            <div className="adm-kpi-sub">Food &amp; ambience</div>
          </div>
          <div className="adm-kpi-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
            </svg>
          </div>
        </Link>

        <Link href="/admin/blogs" className="adm-kpi">
          <div>
            <div className="adm-kpi-label">Blog Posts</div>
            <div className="adm-kpi-val">{counts.blogs}</div>
            <div className="adm-kpi-sub">{counts.publishedBlogs} published</div>
          </div>
          <div className="adm-kpi-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
        </Link>

        <Link href="/admin/inquiries" className="adm-kpi">
          <div>
            <div className="adm-kpi-label">Bookings &amp; Leads</div>
            <div className="adm-kpi-val">{totalLeads}</div>
            <div className="adm-kpi-sub">{counts.subscribers} subscribers</div>
          </div>
          <div className="adm-kpi-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
        </Link>
      </div>

      <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
        <div style={{ padding: "14px 18px 0" }}>
          <div className="adm-tabs" style={{ marginBottom: 10 }}>
            <button
              type="button"
              className={`adm-tab${tab === "categories" ? " active" : ""}`}
              onClick={() => setTab("categories")}
            >
              Menu Categories ({categories.length})
            </button>
            <button
              type="button"
              className={`adm-tab${tab === "blogs" ? " active" : ""}`}
              onClick={() => setTab("blogs")}
            >
              Blog Articles ({blogs.length})
            </button>
            <button
              type="button"
              className={`adm-tab${tab === "seo" ? " active" : ""}`}
              onClick={() => setTab("seo")}
            >
              Dynamic SEO Routes ({seoPages.length})
            </button>
          </div>
        </div>

        {tab === "categories" && (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Slug</th>
                    <th>Dishes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {catPager.pagedItems.map((cat) => (
                    <tr key={cat.slug}>
                      <td data-label="Category">
                        <strong>{cat.name}</strong>
                      </td>
                      <td data-label="Slug">/menu?category={cat.slug}</td>
                      <td data-label="Dishes">
                        <span className="adm-badge adm-badge-blue">{cat.count} items</span>
                      </td>
                      <td data-label="Action">
                        <Link href="/admin/menu" className="adm-btn adm-btn-edit adm-btn-sm">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <AdminPagination
              totalItems={catPager.totalItems}
              currentPage={catPager.page}
              pageSize={catPager.pageSize}
              onPageChange={catPager.setPage}
              pageSizeOptions={[4, 6, 10]}
              onPageSizeChange={catPager.setPageSize}
              label="categories"
            />
          </>
        )}

        {tab === "blogs" && (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {blogPager.pagedItems.map((post) => (
                    <tr key={String(post.id)}>
                      <td data-label="Title">
                        <strong>{post.title}</strong>
                      </td>
                      <td data-label="Category">{post.category || "—"}</td>
                      <td data-label="Status">
                        <span
                          className={`adm-badge ${
                            post.status === "published" ? "adm-badge-green" : "adm-badge-amber"
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td data-label="Action">
                        <Link
                          href={`/admin/blogs/${encodeURIComponent(String(post.id))}`}
                          className="adm-btn adm-btn-edit adm-btn-sm"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <AdminPagination
              totalItems={blogPager.totalItems}
              currentPage={blogPager.page}
              pageSize={blogPager.pageSize}
              onPageChange={blogPager.setPage}
              pageSizeOptions={[4, 6, 10]}
              onPageSizeChange={blogPager.setPageSize}
              label="posts"
            />
          </>
        )}

        {tab === "seo" && (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Route</th>
                    <th>Title</th>
                    <th>Robots</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {seoPager.pagedItems.map((s) => (
                    <tr key={s.route_path}>
                      <td data-label="Route">
                        <strong>{s.route_path}</strong>
                      </td>
                      <td data-label="Title">{s.title}</td>
                      <td data-label="Robots">
                        <span className="adm-badge adm-badge-blue">{s.robots}</span>
                      </td>
                      <td data-label="Action">
                        <Link href="/admin/seo" className="adm-btn adm-btn-edit adm-btn-sm">
                          Edit SEO
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {seoPager.totalItems === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--adm-muted)" }}>
                        No custom SEO overrides saved yet. Use Dynamic Page SEO to customize routes.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <AdminPagination
              totalItems={seoPager.totalItems}
              currentPage={seoPager.page}
              pageSize={seoPager.pageSize}
              onPageChange={seoPager.setPage}
              pageSizeOptions={[4, 6, 10]}
              onPageSizeChange={seoPager.setPageSize}
              label="routes"
            />
          </>
        )}
      </div>
    </>
  );
}
