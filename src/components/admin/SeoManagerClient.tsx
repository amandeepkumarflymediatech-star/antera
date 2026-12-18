"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { PageSeoRecord } from "@/lib/adminStore";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

interface SeoPreset {
  route_path: string;
  title: string;
  description: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  robots?: string;
  canonical?: string;
}

const EMPTY_FORM: PageSeoRecord = {
  route_path: "",
  title: "",
  description: "",
  keywords: "",
  robots: "index, follow",
  canonical_url: "",
  og_title: "",
  og_description: "",
  og_image: "",
  twitter_card: "summary_large_image",
  twitter_title: "",
  twitter_description: "",
  twitter_image: "",
  json_ld: "",
};

function normalizeClientRoute(routePath: string): string {
  let p = (routePath || "").trim();
  if (!p) return "";
  if (!p.startsWith("/")) p = "/" + p;
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p;
}

export function SeoManagerClient({
  initialPages,
  presets,
  initialRoute,
  startNew = false,
}: {
  initialPages: PageSeoRecord[];
  presets: SeoPreset[];
  initialRoute?: string;
  startNew?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [tab, setTab] = useState<"basic" | "social" | "saved">("basic");
  const [sourceFilter, setSourceFilter] = useState<"all" | "override" | "preset">("all");
  const [pages, setPages] = useState<PageSeoRecord[]>(initialPages);
  const [creatingNew, setCreatingNew] = useState<boolean>(startNew);
  const [searchRoutes, setSearchRoutes] = useState("");
  const [confirmDeleteRoute, setConfirmDeleteRoute] = useState<string | null>(null);

  const buildFormForRoute = (routePath: string): PageSeoRecord => {
    const norm = normalizeClientRoute(routePath);
    const existing = initialPages.find((p) => normalizeClientRoute(p.route_path) === norm);
    if (existing) {
      return {
        ...EMPTY_FORM,
        ...existing,
        description: existing.description || "",
        keywords: existing.keywords || "",
        canonical_url: existing.canonical_url || "",
        og_title: existing.og_title || "",
        og_description: existing.og_description || "",
        og_image: existing.og_image || "",
        twitter_card: existing.twitter_card || "summary_large_image",
        twitter_title: existing.twitter_title || "",
        twitter_description: existing.twitter_description || "",
        twitter_image: existing.twitter_image || "",
        json_ld: existing.json_ld || "",
      };
    }
    const preset = presets.find((p) => normalizeClientRoute(p.route_path) === norm);
    return {
      ...EMPTY_FORM,
      route_path: norm || "/",
      title: preset?.title || "",
      description: preset?.description || "",
      og_title: preset?.og_title || "",
      og_description: preset?.og_description || "",
      og_image: preset?.og_image || "",
      canonical_url: preset?.canonical || "",
      robots: preset?.robots || "index, follow",
    };
  };

  const [form, setForm] = useState<PageSeoRecord>(() => {
    if (startNew) return { ...EMPTY_FORM };
    return buildFormForRoute(initialRoute || "/");
  });
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<"og" | "twitter" | null>(null);

  const handleSeoImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "og" | "twitter"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(target);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "seo");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        if (target === "og") {
          setForm((prev) => ({
            ...prev,
            og_image: data.url,
            twitter_image: prev.twitter_image || data.url,
          }));
        } else {
          setForm((prev) => ({ ...prev, twitter_image: data.url }));
        }
        showToast("SEO image uploaded!", "success");
      } else {
        showToast(data.error || "Upload failed.", "error");
      }
    } catch {
      showToast("Network error during image upload.", "error");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const allRoutesList = useMemo(() => {
    const map = new Map<
      string,
      { route_path: string; title: string; robots: string; isOverride: boolean }
    >();
    for (const saved of pages) {
      const norm = normalizeClientRoute(saved.route_path);
      if (!norm) continue;
      map.set(norm, {
        route_path: norm,
        title: saved.title,
        robots: saved.robots || "index, follow",
        isOverride: true,
      });
    }
    for (const p of presets) {
      const norm = normalizeClientRoute(p.route_path);
      if (!norm || map.has(norm)) continue;
      map.set(norm, {
        route_path: norm,
        title: p.title,
        robots: p.robots || "index, follow",
        isOverride: false,
      });
    }
    let list = Array.from(map.values());
    if (sourceFilter === "override") list = list.filter((r) => r.isOverride);
    else if (sourceFilter === "preset") list = list.filter((r) => !r.isOverride);
    const q = searchRoutes.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) => r.route_path.toLowerCase().includes(q) || r.title.toLowerCase().includes(q)
    );
  }, [presets, pages, searchRoutes, sourceFilter]);

  const presetPager = usePagination(presets, 5);
  const allPagesPager = usePagination(allRoutesList, 5);

  const selectRoute = (routePath: string) => {
    setCreatingNew(false);
    setConfirmDeleteRoute(null);
    const norm = normalizeClientRoute(routePath);
    const existing = pages.find((p) => normalizeClientRoute(p.route_path) === norm);
    if (existing) {
      setForm({
        ...EMPTY_FORM,
        ...existing,
        description: existing.description || "",
        keywords: existing.keywords || "",
        canonical_url: existing.canonical_url || "",
        og_title: existing.og_title || "",
        og_description: existing.og_description || "",
        og_image: existing.og_image || "",
        twitter_card: existing.twitter_card || "summary_large_image",
        twitter_title: existing.twitter_title || "",
        twitter_description: existing.twitter_description || "",
        twitter_image: existing.twitter_image || "",
        json_ld: existing.json_ld || "",
      });
      return;
    }
    const preset = presets.find((p) => normalizeClientRoute(p.route_path) === norm);
    setForm({
      ...EMPTY_FORM,
      route_path: norm,
      title: preset?.title || "",
      description: preset?.description || "",
      og_title: preset?.og_title || "",
      og_description: preset?.og_description || "",
      og_image: preset?.og_image || "",
      canonical_url: preset?.canonical || "",
      robots: preset?.robots || "index, follow",
    });
  };

  const handleStartNew = () => {
    setCreatingNew(true);
    setConfirmDeleteRoute(null);
    setForm({ ...EMPTY_FORM });
    setTab("basic");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const norm = normalizeClientRoute(form.route_path);
    if (!norm || !form.title.trim()) {
      setTab("basic");
      showToast("Route path (e.g. /special-menu) and SEO title are required.", "error");
      return;
    }
    if (form.json_ld?.trim()) {
      try {
        JSON.parse(form.json_ld);
      } catch {
        setTab("social");
        showToast("Custom JSON-LD must be valid JSON.", "error");
        return;
      }
    }

    setSaving(true);
    try {
      const existsAlready = pages.some((p) => normalizeClientRoute(p.route_path) === norm);
      const method = creatingNew && !existsAlready ? "POST" : "PUT";
      const res = await fetch("/api/admin/seo", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, route_path: norm }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save SEO.", "error");
      } else {
        setCreatingNew(false);
        if (Array.isArray(data.pages)) {
          setPages(data.pages);
        } else {
          setPages((prev) => {
            const idx = prev.findIndex((p) => normalizeClientRoute(p.route_path) === norm);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = data.page;
              return copy;
            }
            return [...prev, data.page].sort((a, b) => a.route_path.localeCompare(b.route_path));
          });
        }
        setForm((prev) => ({ ...prev, route_path: data.page.route_path }));
        router.refresh();
        showToast(
          method === "POST"
            ? `Created SEO page for ${data.page.route_path}`
            : `Updated & applied SEO for ${data.page.route_path}`,
          "success"
        );
      }
    } catch {
      showToast("Network error while saving SEO.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (routePath: string) => {
    const norm = normalizeClientRoute(routePath);
    const res = await fetch(`/api/admin/seo?route=${encodeURIComponent(norm)}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (Array.isArray(data.pages)) {
        setPages(data.pages);
      } else {
        setPages((prev) => prev.filter((p) => normalizeClientRoute(p.route_path) !== norm));
      }
      setConfirmDeleteRoute(null);
      if (normalizeClientRoute(form.route_path) === norm) {
        const preset = presets.find((p) => normalizeClientRoute(p.route_path) === norm);
        if (preset) selectRoute(norm);
        else handleStartNew();
      }
      router.refresh();
      showToast(`SEO override removed for ${norm}.`, "success");
    } else {
      showToast(data.error || "Failed to delete SEO override.", "error");
    }
  };

  const currentNormRoute = normalizeClientRoute(form.route_path);
  const currentHasOverride = Boolean(
    currentNormRoute && pages.some((p) => normalizeClientRoute(p.route_path) === currentNormRoute)
  );

  return (
    <form onSubmit={handleSave} noValidate>
      <div className="adm-toolbar">
        <div>
          <h2>Dynamic Page SEO</h2>
          <p>Create, inspect, edit, or delete meta tags, OpenGraph, Twitter Cards, and JSON-LD for any route.</p>
        </div>
        <div className="adm-toolbar-actions">
          <button type="button" className="adm-btn adm-btn-gold adm-btn-sm" onClick={handleStartNew}>
            + Add New Page SEO
          </button>
          {currentNormRoute && (
            <a
              href={currentNormRoute}
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn-ghost adm-btn-sm"
            >
              View Page ↗
            </a>
          )}
          <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={saving}>
            {saving ? "Saving..." : creatingNew ? "Create Page SEO" : "Save Page SEO"}
          </button>
        </div>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "basic" ? " active" : ""}`}
          onClick={() => setTab("basic")}
        >
          1. Core Meta ({creatingNew ? "New Route" : form.route_path || "/"})
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "social" ? " active" : ""}`}
          onClick={() => setTab("social")}
        >
          2. OpenGraph, Twitter &amp; JSON-LD
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "saved" ? " active" : ""}`}
          onClick={() => setTab("saved")}
        >
          3. All Pages &amp; Overrides ({allRoutesList.length})
        </button>
      </div>

      {tab === "basic" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid var(--adm-border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <span className="adm-label" style={{ marginBottom: 0 }}>
                {creatingNew ? "Creating New Custom Route (or click an existing route below)" : "Quick-Select Route Preset"}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {currentHasOverride && (
                  confirmDeleteRoute === currentNormRoute ? (
                    <>
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger adm-btn-sm"
                        onClick={() => handleDelete(currentNormRoute)}
                      >
                        Confirm Delete Override
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => setConfirmDeleteRoute(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => setConfirmDeleteRoute(currentNormRoute)}
                    >
                      Delete Override
                    </button>
                  )
                )}
                <AdminPagination
                  compact
                  totalItems={presetPager.totalItems}
                  currentPage={presetPager.page}
                  pageSize={presetPager.pageSize}
                  onPageChange={presetPager.setPage}
                  label="routes"
                />
              </div>
            </div>
            <div className="adm-pills" style={{ marginBottom: 0 }}>
              {presetPager.pagedItems.map((p) => {
                const active = !creatingNew && form.route_path === p.route_path;
                const hasOverride = pages.some((x) => x.route_path === p.route_path);
                return (
                  <button
                    key={p.route_path}
                    type="button"
                    className={`adm-pill${active ? " active" : ""}${hasOverride && !active ? " has-dot" : ""}`}
                    onClick={() => selectRoute(p.route_path)}
                  >
                    {p.route_path}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Route Path *</label>
              <input
                type="text"
                className="adm-input"
                value={form.route_path}
                onChange={(e) => setForm({ ...form, route_path: e.target.value })}
                placeholder="/special-events or /about"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Robots</label>
              <select
                className="adm-select"
                value={form.robots}
                onChange={(e) => setForm({ ...form, robots: e.target.value })}
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Meta Title * ({form.title.length}/60)</label>
              <input
                type="text"
                className="adm-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Page title for Google Search..."
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Canonical URL</label>
              <input
                type="text"
                className="adm-input"
                value={form.canonical_url || ""}
                onChange={(e) => setForm({ ...form, canonical_url: e.target.value })}
                placeholder={`https://antera.com.au${form.route_path || "/"}`}
              />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Meta Description ({(form.description || "").length}/160)</label>
              <input
                type="text"
                className="adm-input"
                value={form.description || ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Meta description shown in search results..."
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Meta Keywords (comma-separated)</label>
              <input
                type="text"
                className="adm-input"
                value={form.keywords || ""}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                placeholder="indian restaurant riverstone, biryani sydney..."
              />
            </div>
          </div>
        </div>
      )}

      {tab === "social" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">OpenGraph Title</label>
              <input
                type="text"
                className="adm-input"
                value={form.og_title || ""}
                onChange={(e) => setForm({ ...form, og_title: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">OpenGraph Description</label>
              <input
                type="text"
                className="adm-input"
                value={form.og_description || ""}
                onChange={(e) => setForm({ ...form, og_description: e.target.value })}
              />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">OpenGraph Image (Local Upload or URL)</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                <input
                  type="text"
                  className="adm-input"
                  value={form.og_image || ""}
                  onChange={(e) => setForm({ ...form, og_image: e.target.value })}
                  placeholder="/assets/uploads/seo/... or https://..."
                />
                {form.og_image && (
                  <img
                    src={form.og_image}
                    alt="OG preview"
                    style={{ width: 52, height: 38, objectFit: "cover", borderRadius: 6, border: "1px solid var(--adm-border)", flexShrink: 0 }}
                  />
                )}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <label className="adm-btn adm-btn-edit adm-btn-sm" style={{ cursor: "pointer" }}>
                  {uploadingField === "og" ? "Uploading..." : "Upload OG Image"}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    disabled={uploadingField !== null}
                    onChange={(e) => handleSeoImageUpload(e, "og")}
                  />
                </label>
                {form.og_image && (
                  <button
                    type="button"
                    className="adm-btn adm-btn-ghost adm-btn-sm"
                    onClick={() => setForm({ ...form, og_image: "" })}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-label">Twitter Image (Local Upload or URL)</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                <input
                  type="text"
                  className="adm-input"
                  value={form.twitter_image || ""}
                  onChange={(e) => setForm({ ...form, twitter_image: e.target.value })}
                  placeholder="/assets/uploads/seo/... or https://..."
                />
                {form.twitter_image && (
                  <img
                    src={form.twitter_image}
                    alt="Twitter preview"
                    style={{ width: 52, height: 38, objectFit: "cover", borderRadius: 6, border: "1px solid var(--adm-border)", flexShrink: 0 }}
                  />
                )}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <label className="adm-btn adm-btn-edit adm-btn-sm" style={{ cursor: "pointer" }}>
                  {uploadingField === "twitter" ? "Uploading..." : "Upload Twitter Image"}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    disabled={uploadingField !== null}
                    onChange={(e) => handleSeoImageUpload(e, "twitter")}
                  />
                </label>
                {form.og_image && form.twitter_image !== form.og_image && (
                  <button
                    type="button"
                    className="adm-btn adm-btn-ghost adm-btn-sm"
                    onClick={() => setForm({ ...form, twitter_image: form.og_image })}
                  >
                    Use OG Image
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="adm-grid-3">
            <div className="adm-field">
              <label className="adm-label">Twitter Card</label>
              <select
                className="adm-select"
                value={form.twitter_card || "summary_large_image"}
                onChange={(e) => setForm({ ...form, twitter_card: e.target.value })}
              >
                <option value="summary_large_image">summary_large_image</option>
                <option value="summary">summary</option>
              </select>
            </div>
            <div className="adm-field">
              <label className="adm-label">Twitter Title</label>
              <input
                type="text"
                className="adm-input"
                value={form.twitter_title || ""}
                onChange={(e) => setForm({ ...form, twitter_title: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Twitter Description</label>
              <input
                type="text"
                className="adm-input"
                value={form.twitter_description || ""}
                onChange={(e) => setForm({ ...form, twitter_description: e.target.value })}
              />
            </div>
          </div>

          <div className="adm-field" style={{ marginBottom: 0 }}>
            <label className="adm-label">Custom Page JSON-LD Schema (optional JSON)</label>
            <textarea
              className="adm-textarea adm-code"
              rows={2}
              value={form.json_ld || ""}
              onChange={(e) => setForm({ ...form, json_ld: e.target.value })}
              placeholder='{"@context":"https://schema.org","@type":"WebPage"}'
            />
          </div>
        </div>
      )}

      {tab === "saved" && (
        <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--adm-border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div className="adm-pills" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`adm-pill${sourceFilter === "all" ? " active" : ""}`}
                onClick={() => {
                  setSourceFilter("all");
                  allPagesPager.resetPage();
                }}
              >
                All ({presets.length > 0 || pages.length > 0 ? new Set([...presets.map((x) => normalizeClientRoute(x.route_path)), ...pages.map((x) => normalizeClientRoute(x.route_path))]).size : 0})
              </button>
              <button
                type="button"
                className={`adm-pill${sourceFilter === "override" ? " active" : ""}`}
                onClick={() => {
                  setSourceFilter("override");
                  allPagesPager.resetPage();
                }}
              >
                Saved Overrides ({pages.length})
              </button>
              <button
                type="button"
                className={`adm-pill${sourceFilter === "preset" ? " active" : ""}`}
                onClick={() => {
                  setSourceFilter("preset");
                  allPagesPager.resetPage();
                }}
              >
                Default Presets
              </button>
            </div>
            <input
              type="text"
              className="adm-input"
              placeholder="Search pages by route or title..."
              value={searchRoutes}
              onChange={(e) => {
                setSearchRoutes(e.target.value);
                allPagesPager.resetPage();
              }}
              style={{ maxWidth: 260 }}
            />
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Title</th>
                  <th>Source</th>
                  <th>Robots</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allPagesPager.pagedItems.map((p) => (
                  <tr key={p.route_path}>
                    <td data-label="Route">
                      <strong>{p.route_path}</strong>
                    </td>
                    <td data-label="Title">{p.title || "—"}</td>
                    <td data-label="Source">
                      <span className={`adm-badge ${p.isOverride ? "adm-badge-green" : "adm-badge-amber"}`}>
                        {p.isOverride ? "Custom Override" : "Default Preset"}
                      </span>
                    </td>
                    <td data-label="Robots">
                      <span className="adm-badge adm-badge-blue">{p.robots}</span>
                    </td>
                    <td data-label="Actions">
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="adm-btn adm-btn-edit adm-btn-sm"
                          onClick={() => {
                            selectRoute(p.route_path);
                            setTab("basic");
                          }}
                        >
                          Edit
                        </button>
                        <a
                          href={p.route_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                        >
                          View
                        </a>
                        {p.isOverride && (
                          confirmDeleteRoute === p.route_path ? (
                            <>
                              <button
                                type="button"
                                className="adm-btn adm-btn-danger adm-btn-sm"
                                onClick={() => handleDelete(p.route_path)}
                              >
                                Confirm?
                              </button>
                              <button
                                type="button"
                                className="adm-btn adm-btn-ghost adm-btn-sm"
                                onClick={() => setConfirmDeleteRoute(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="adm-btn adm-btn-danger adm-btn-sm"
                              onClick={() => setConfirmDeleteRoute(p.route_path)}
                            >
                              Delete
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {allRoutesList.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: 28, color: "var(--adm-muted)" }}>
                      No routes match your search. Click &ldquo;+ Add New Page SEO&rdquo; to add a route.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            totalItems={allPagesPager.totalItems}
            currentPage={allPagesPager.page}
            pageSize={allPagesPager.pageSize}
            onPageChange={allPagesPager.setPage}
            onPageSizeChange={allPagesPager.setPageSize}
            label="pages"
          />
        </div>
      )}
    </form>
  );
}
