"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { AdminBlogRow } from "@/lib/adminStore";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

export function BlogListClient({ initialBlogs }: { initialBlogs: AdminBlogRow[] }) {
  const { showToast } = useToast();
  const [blogs, setBlogs] = useState<AdminBlogRow[]>(initialBlogs);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      if (filter !== "all" && b.status !== filter) return false;
      if (q && !b.title.toLowerCase().includes(q) && !b.slug.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [blogs, filter, search]);

  const pager = usePagination(filtered, 5);

  const handleDelete = async (id: string | number, slug: string) => {
    const target = String(id || slug);
    setDeletingId(target);
    try {
      const res = await fetch(`/api/admin/blogs/${encodeURIComponent(target)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBlogs((prev) => prev.filter((b) => String(b.id) !== target && b.slug !== slug));
        setConfirmDeleteId(null);
        showToast("Blog post deleted.", "success");
      } else {
        showToast(data.error || "Failed to delete blog post.", "error");
      }
    } catch {
      showToast("Network error while deleting blog post.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="adm-toolbar">
        <div>
          <h2>Blog Posts ({blogs.length})</h2>
          <p>Create, read, update, and delete articles &amp; per-article SEO.</p>
        </div>
        <div className="adm-toolbar-actions">
          <Link href="/admin/blogs/new" className="adm-btn adm-btn-primary">
            + Add New Blog
          </Link>
        </div>
      </div>

      <div className="adm-card" style={{ padding: "12px 16px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div className="adm-pills" style={{ marginBottom: 0 }}>
            {(["all", "published", "draft"] as const).map((status) => (
              <button
                key={status}
                type="button"
                className={`adm-pill${filter === status ? " active" : ""}`}
                onClick={() => {
                  setFilter(status);
                  pager.resetPage();
                }}
                style={{ textTransform: "capitalize" }}
              >
                {status}
              </button>
            ))}
          </div>
          <input
            type="text"
            className="adm-input"
            placeholder="Search by title or slug..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              pager.resetPage();
            }}
            style={{ maxWidth: 280 }}
          />
        </div>
      </div>

      <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Post</th>
                <th>Category</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pager.pagedItems.map((post) => {
                const postKey = String(post.id || post.slug);
                return (
                  <tr key={postKey}>
                    <td data-label="Post">
                      <div style={{ fontWeight: 700, color: "var(--adm-ink)" }}>{post.title}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--adm-muted)", marginTop: 2 }}>
                        /blog/{post.slug}
                      </div>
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
                    <td data-label="Date">{post.dateText || "—"}</td>
                    <td data-label="Actions">
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <Link
                          href={`/admin/blogs/${encodeURIComponent(postKey)}`}
                          className="adm-btn adm-btn-edit adm-btn-sm"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/admin/seo?route=${encodeURIComponent(`/blog/${post.slug}`)}`}
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                        >
                          SEO
                        </Link>
                        <a
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                        >
                          View
                        </a>
                        {confirmDeleteId === postKey ? (
                          <>
                            <button
                              type="button"
                              className="adm-btn adm-btn-danger adm-btn-sm"
                              disabled={deletingId === postKey}
                              onClick={() => handleDelete(post.id, post.slug)}
                            >
                              {deletingId === postKey ? "..." : "Confirm?"}
                            </button>
                            <button
                              type="button"
                              className="adm-btn adm-btn-ghost adm-btn-sm"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="adm-btn adm-btn-danger adm-btn-sm"
                            onClick={() => setConfirmDeleteId(postKey)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 28, color: "var(--adm-muted)" }}>
                    No matching blog posts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          totalItems={pager.totalItems}
          currentPage={pager.page}
          pageSize={pager.pageSize}
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
          label="posts"
        />
      </div>
    </>
  );
}
