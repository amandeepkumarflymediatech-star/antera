"use client";

import React, { useMemo, useState } from "react";
import type { AdminGalleryRow } from "@/lib/adminDynamicStore";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

const TYPES = ["all", "food", "ambience", "events", "team"];

export function GalleryManagerClient({ initialItems }: { initialItems: AdminGalleryRow[] }) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"grid" | "upload">("grid");
  const [items, setItems] = useState<AdminGalleryRow[]>(initialItems);
  const [filter, setFilter] = useState("all");

  const [src, setSrc] = useState("");
  const [alt, setAlt] = useState("");
  const [type, setType] = useState("food");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const visible = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.type === filter);
  }, [items, filter]);

  const pager = usePagination(visible, 8);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "gallery");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setSrc(data.url);
        showToast("Photo uploaded!", "success");
      } else {
        showToast(data.error || "Upload failed.", "error");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!src.trim()) {
      showToast("Please upload or enter an image URL.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ src, alt: alt || "Antera Dish", type }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems(data.items);
        setSrc("");
        setAlt("");
        setTab("grid");
        pager.resetPage();
        showToast("Added to gallery!", "success");
      } else {
        showToast(data.error || "Failed to add photo.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (!confirm("Remove this photo from gallery?")) return;
    const res = await fetch(`/api/admin/gallery?id=${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setItems(data.items);
      showToast("Photo removed.", "success");
    } else {
      showToast("Failed to remove photo.", "error");
    }
  };

  return (
    <>
      <div className="adm-toolbar">
        <div>
          <h2>Photo Gallery Manager ({items.length})</h2>
          <p>Paginated gallery cards across dish, ambience, event, and team photos.</p>
        </div>
        <div className="adm-toolbar-actions">
          <button
            type="button"
            className="adm-btn adm-btn-primary adm-btn-sm"
            onClick={() => setTab(tab === "grid" ? "upload" : "grid")}
          >
            {tab === "grid" ? "+ Upload Photo" : "← Back to Gallery"}
          </button>
          <a href="/gallery" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm">
            Live Gallery ↗
          </a>
        </div>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "grid" ? " active" : ""}`}
          onClick={() => setTab("grid")}
        >
          Gallery Photos ({visible.length})
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "upload" ? " active" : ""}`}
          onClick={() => setTab("upload")}
        >
          + Upload Photo
        </button>
      </div>

      {tab === "upload" && (
        <form onSubmit={handleAdd} className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <h3 className="adm-card-title">Add Gallery Photo</h3>
          </div>
          <div className="adm-grid-3">
            <div className="adm-field">
              <label className="adm-label">Image Path / URL *</label>
              <input
                type="text"
                className="adm-input"
                required
                value={src}
                onChange={(e) => setSrc(e.target.value)}
                placeholder="/assets/uploads/gallery/..."
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Alt Text / Caption</label>
              <input
                type="text"
                className="adm-input"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="e.g. Chicken Biryani at Antera"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Category</label>
              <select className="adm-select" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="food">Food</option>
                <option value="ambience">Ambience</option>
                <option value="events">Events</option>
                <option value="team">Team</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} />
            {src && (
              <img
                src={src}
                alt="Preview"
                style={{ width: 64, height: 48, objectFit: "cover", borderRadius: 6 }}
              />
            )}
            <button type="submit" className="adm-btn adm-btn-primary" disabled={saving || uploading}>
              {saving ? "Adding..." : "+ Add Photo to Gallery"}
            </button>
          </div>
        </form>
      )}

      {tab === "grid" && (
        <div className="adm-card" style={{ padding: 14, marginBottom: 0 }}>
          <div className="adm-pills" style={{ marginBottom: 12 }}>
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className={`adm-pill${filter === t ? " active" : ""}`}
                onClick={() => {
                  setFilter(t);
                  pager.resetPage();
                }}
                style={{ textTransform: "capitalize" }}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="adm-media-grid">
            {pager.pagedItems.map((item) => (
              <div key={String(item.id) + item.src} className="adm-media-card">
                <img src={item.src} alt={item.alt} loading="lazy" />
                <div className="adm-media-card-body">
                  <div style={{ fontWeight: 700, fontSize: "0.8rem", lineHeight: 1.25 }}>
                    {(item.alt || "Untitled").slice(0, 32)}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                    <span className="adm-badge adm-badge-blue">{item.type}</span>
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <AdminPagination
            compact
            totalItems={pager.totalItems}
            currentPage={pager.page}
            pageSize={pager.pageSize}
            onPageChange={pager.setPage}
            pageSizeOptions={[4, 8, 12]}
            onPageSizeChange={pager.setPageSize}
            label="photos"
          />
        </div>
      )}
    </>
  );
}
