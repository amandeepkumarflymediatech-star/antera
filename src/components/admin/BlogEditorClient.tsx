"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AdminBlogRow } from "@/lib/adminStore";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

const CKEditorField = dynamic(
  () => import("./CKEditorField").then((m) => m.CKEditorField),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          minHeight: 210,
          border: "1px solid var(--adm-border)",
          borderRadius: 10,
          padding: 16,
          color: "var(--adm-muted)",
          background: "#faf8f4",
        }}
      >
        Loading CKEditor...
      </div>
    ),
  }
);

interface BlogEditorClientProps {
  mode: "create" | "edit";
  initialBlog?: AdminBlogRow;
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function BlogEditorClient({ mode, initialBlog }: BlogEditorClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [tab, setTab] = useState<"content" | "media" | "faqs" | "seo">("content");

  const [title, setTitle] = useState(initialBlog?.title || "");
  const [slug, setSlug] = useState(initialBlog?.slug || "");
  const [slugLocked, setSlugLocked] = useState(mode === "edit");
  const [category, setCategory] = useState(initialBlog?.category || "Indian Food");
  const [status, setStatus] = useState<"published" | "draft">(initialBlog?.status || "published");
  const [dateText, setDateText] = useState(
    initialBlog?.dateText ||
      new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  );
  const [readTime, setReadTime] = useState(initialBlog?.readTime || "5 min read");
  const [lead, setLead] = useState(initialBlog?.lead || "");
  const [excerpt, setExcerpt] = useState(initialBlog?.excerpt || "");
  const [featuredImage, setFeaturedImage] = useState(initialBlog?.localFeaturedImage || "");
  const [contentHtml, setContentHtml] = useState(
    initialBlog?.contentHtml || "<p>Start writing your article...</p>"
  );

  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>(
    initialBlog?.faqs?.map((f) => ({ question: f.question, answer: f.answer })) || []
  );
  const faqPager = usePagination(faqs, 2);

  const initOg = (initialBlog?.seo?.openGraph || {}) as Record<string, string>;
  const [seoTitle, setSeoTitle] = useState(initialBlog?.seo?.title || "");
  const [seoDescription, setSeoDescription] = useState(initialBlog?.seo?.description || "");
  const [seoRobots, setSeoRobots] = useState(
    (initialBlog?.seo as Record<string, string> | undefined)?.robots || "index, follow"
  );
  const [seoCanonical, setSeoCanonical] = useState(
    (initialBlog?.seo as Record<string, string> | undefined)?.canonical || ""
  );
  const [ogTitle, setOgTitle] = useState(initOg["og:title"] || "");
  const [ogDescription, setOgDescription] = useState(initOg["og:description"] || "");
  const [ogImage, setOgImage] = useState(initOg["og:image"] || "");
  const [customJsonLd, setCustomJsonLd] = useState(() => {
    const ld = initialBlog?.seo?.jsonLd;
    return ld && ld.length > 0 ? JSON.stringify(ld, null, 2) : "";
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugLocked) setSlug(slugify(val));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "blog");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setFeaturedImage(data.url);
        if (!ogImage) setOgImage(data.url);
        showToast("Image uploaded!", "success");
      } else {
        showToast(data.error || "Upload failed.", "error");
      }
    } catch {
      showToast("Upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim() || !contentHtml.trim()) {
      setTab("content");
      showToast("Title, URL slug, and HTML content are required.", "error");
      return;
    }
    if (customJsonLd.trim()) {
      try {
        JSON.parse(customJsonLd);
      } catch {
        setTab("seo");
        showToast("Custom JSON-LD must be valid JSON.", "error");
        return;
      }
    }

    setSaving(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/blogs"
          : `/api/admin/blogs/${encodeURIComponent(String(initialBlog?.id || initialBlog?.slug))}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          category,
          status,
          dateText,
          readTime,
          lead,
          excerpt: excerpt || lead,
          featuredImage,
          contentHtml,
          faqs,
          seo: {
            title: seoTitle || title,
            description: seoDescription || lead || excerpt,
            robots: seoRobots,
            canonical: seoCanonical || `https://antera.com.au/blog/${slug}`,
            ogTitle: ogTitle || seoTitle || title,
            ogDescription: ogDescription || seoDescription || lead,
            ogImage: ogImage || featuredImage,
            jsonLd: customJsonLd.trim() || undefined,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save blog post.", "error");
      } else {
        showToast(mode === "create" ? "Blog created!" : "Blog updated!", "success");
        router.push("/admin/blogs");
        router.refresh();
      }
    } catch {
      showToast("Network error while saving.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} noValidate>
      <div className="adm-toolbar">
        <div>
          <h2>{mode === "create" ? "Add New Blog Post" : "Edit Blog Post"}</h2>
          <p>Switch tabs below to edit content, image, FAQs, and SEO without scrolling.</p>
        </div>
        <div className="adm-toolbar-actions">
          <Link href="/admin/blogs" className="adm-btn adm-btn-ghost adm-btn-sm">
            ← Back to Blogs
          </Link>
          {mode === "edit" && initialBlog && (
            <>
              <a
                href={`/blog/${initialBlog.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="adm-btn adm-btn-ghost adm-btn-sm"
              >
                View Post ↗
              </a>
              {confirmDelete ? (
                <>
                  <button
                    type="button"
                    className="adm-btn adm-btn-danger adm-btn-sm"
                    disabled={deleting}
                    onClick={async () => {
                      setDeleting(true);
                      try {
                        const target = String(initialBlog.id || initialBlog.slug);
                        const res = await fetch(
                          `/api/admin/blogs/${encodeURIComponent(target)}`,
                          { method: "DELETE" }
                        );
                        if (res.ok) {
                          showToast("Blog post deleted.", "success");
                          router.push("/admin/blogs");
                          router.refresh();
                        } else {
                          const err = await res.json().catch(() => ({}));
                          showToast(err.error || "Failed to delete post.", "error");
                        }
                      } finally {
                        setDeleting(false);
                      }
                    }}
                  >
                    {deleting ? "Deleting..." : "Confirm Delete?"}
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-ghost adm-btn-sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="adm-btn adm-btn-danger adm-btn-sm"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </button>
              )}
            </>
          )}
          <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Save Blog Post" : "Update Blog"}
          </button>
        </div>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "content" ? " active" : ""}`}
          onClick={() => setTab("content")}
        >
          1. Article Content
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "media" ? " active" : ""}`}
          onClick={() => setTab("media")}
        >
          2. Media &amp; Publish Info
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "faqs" ? " active" : ""}`}
          onClick={() => setTab("faqs")}
        >
          3. FAQs ({faqs.length})
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "seo" ? " active" : ""}`}
          onClick={() => setTab("seo")}
        >
          4. SEO &amp; Schema
        </button>
      </div>

      {tab === "content" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Title *</label>
              <input
                type="text"
                className="adm-input"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Top 10 South Indian Dishes to Try in Riverstone"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">URL Slug *</label>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ color: "var(--adm-muted)", fontSize: "0.82rem" }}>/blog/</span>
                <input
                  type="text"
                  className="adm-input"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    setSlug(e.target.value);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Lead / Summary</label>
              <input
                type="text"
                className="adm-input"
                value={lead}
                onChange={(e) => setLead(e.target.value)}
                placeholder="Intro summary shown above article body..."
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Card Excerpt (optional)</label>
              <input
                type="text"
                className="adm-input"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Shown on /blog listing card"
              />
            </div>
          </div>

          <div className="adm-field" style={{ marginBottom: 0 }}>
            <label className="adm-label">
              Article Content (CKEditor — Visual &amp; HTML Source) *
            </label>
            <CKEditorField value={contentHtml} onChange={setContentHtml} />
          </div>
        </div>
      )}

      {tab === "media" && (
        <div className="adm-grid-2">
          <div className="adm-card" style={{ marginBottom: 0 }}>
            <div className="adm-card-head">
              <h3 className="adm-card-title">Publish Settings</h3>
            </div>
            <div className="adm-grid-2">
              <div className="adm-field">
                <label className="adm-label">Status</label>
                <select
                  className="adm-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "published" | "draft")}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="adm-field">
                <label className="adm-label">Category</label>
                <input
                  type="text"
                  className="adm-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Indian Food"
                />
              </div>
              <div className="adm-field" style={{ marginBottom: 0 }}>
                <label className="adm-label">Display Date</label>
                <input
                  type="text"
                  className="adm-input"
                  value={dateText}
                  onChange={(e) => setDateText(e.target.value)}
                />
              </div>
              <div className="adm-field" style={{ marginBottom: 0 }}>
                <label className="adm-label">Read Time</label>
                <input
                  type="text"
                  className="adm-input"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="adm-card" style={{ marginBottom: 0 }}>
            <div className="adm-card-head">
              <h3 className="adm-card-title">Featured Image</h3>
            </div>
            <div className="adm-field">
              <label className="adm-label">Image URL / Path</label>
              <input
                type="text"
                className="adm-input"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="/assets/uploads/blog/..."
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Upload Image</label>
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                {featuredImage && (
                  <img
                    src={featuredImage}
                    alt="Preview"
                    style={{ width: 88, height: 56, objectFit: "cover", borderRadius: 8 }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "faqs" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <h3 className="adm-card-title">Article FAQs ({faqs.length})</h3>
            <button
              type="button"
              className="adm-btn adm-btn-edit adm-btn-sm"
              onClick={() => {
                setFaqs((prev) => [...prev, { question: "", answer: "" }]);
                const nextTotal = Math.ceil((faqs.length + 1) / faqPager.pageSize);
                faqPager.setPage(nextTotal);
              }}
            >
              + Add FAQ
            </button>
          </div>

          {faqs.length === 0 ? (
            <p style={{ color: "var(--adm-muted)", fontSize: "0.88rem", margin: 0 }}>
              No FAQs added yet. Click &ldquo;+ Add FAQ&rdquo; to attach expandable Q&amp;A items.
            </p>
          ) : (
            <>
              {faqPager.pagedItems.map((faq, localIdx) => {
                const realIdx = (faqPager.page - 1) * faqPager.pageSize + localIdx;
                return (
                  <div
                    key={realIdx}
                    style={{
                      padding: 12,
                      marginBottom: 10,
                      border: "1px solid var(--adm-border)",
                      borderRadius: 10,
                      background: "#faf8f4",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <strong style={{ fontSize: "0.78rem", color: "var(--adm-gold)" }}>
                        FAQ #{realIdx + 1}
                      </strong>
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger adm-btn-sm"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== realIdx))}
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      className="adm-input"
                      style={{ marginBottom: 6 }}
                      placeholder="Question"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((f, i) => (i === realIdx ? { ...f, question: e.target.value } : f))
                        )
                      }
                    />
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="Answer"
                      value={faq.answer}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((f, i) => (i === realIdx ? { ...f, answer: e.target.value } : f))
                        )
                      }
                    />
                  </div>
                );
              })}
              <AdminPagination
                compact
                totalItems={faqPager.totalItems}
                currentPage={faqPager.page}
                pageSize={faqPager.pageSize}
                onPageChange={faqPager.setPage}
                label="FAQs"
              />
            </>
          )}
        </div>
      )}

      {tab === "seo" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Meta Title ({seoTitle.length}/60)</label>
              <input
                type="text"
                className="adm-input"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Defaults to article title"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Robots</label>
              <select
                className="adm-select"
                value={seoRobots}
                onChange={(e) => setSeoRobots(e.target.value)}
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Meta Description ({seoDescription.length}/160)</label>
              <input
                type="text"
                className="adm-input"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Defaults to article lead/excerpt"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Canonical URL</label>
              <input
                type="text"
                className="adm-input"
                value={seoCanonical}
                onChange={(e) => setSeoCanonical(e.target.value)}
                placeholder={`https://antera.com.au/blog/${slug || "your-slug"}`}
              />
            </div>
          </div>

          <div className="adm-grid-3">
            <div className="adm-field">
              <label className="adm-label">OpenGraph Title</label>
              <input
                type="text"
                className="adm-input"
                value={ogTitle}
                onChange={(e) => setOgTitle(e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">OpenGraph Image (Local Upload or URL)</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                <input
                  type="text"
                  className="adm-input"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  placeholder="/assets/uploads/seo/..."
                />
                {ogImage && (
                  <img
                    src={ogImage}
                    alt="OG preview"
                    style={{ width: 48, height: 36, objectFit: "cover", borderRadius: 6, border: "1px solid var(--adm-border)", flexShrink: 0 }}
                  />
                )}
              </div>
              <label className="adm-btn adm-btn-edit adm-btn-sm" style={{ cursor: "pointer" }}>
                {uploading ? "Uploading..." : "Upload OG Image"}
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  disabled={uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      const fd = new FormData();
                      fd.append("file", file);
                      fd.append("folder", "seo");
                      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                      const data = await res.json();
                      if (res.ok && data.url) {
                        setOgImage(data.url);
                        showToast("OG image uploaded!", "success");
                      } else {
                        showToast(data.error || "Upload failed.", "error");
                      }
                    } finally {
                      setUploading(false);
                      e.target.value = "";
                    }
                  }}
                />
              </label>
            </div>
            <div className="adm-field">
              <label className="adm-label">OpenGraph Description</label>
              <input
                type="text"
                className="adm-input"
                value={ogDescription}
                onChange={(e) => setOgDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="adm-field" style={{ marginBottom: 0 }}>
            <label className="adm-label">Custom JSON-LD Schema (optional JSON)</label>
            <textarea
              className="adm-textarea adm-code"
              rows={3}
              value={customJsonLd}
              onChange={(e) => setCustomJsonLd(e.target.value)}
              placeholder='{"@context":"https://schema.org","@type":"BlogPosting",...}'
            />
          </div>
        </div>
      )}
    </form>
  );
}
