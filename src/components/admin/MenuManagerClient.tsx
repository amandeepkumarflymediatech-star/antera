"use client";

import React, { useMemo, useState } from "react";
import type { AdminMenuCategory, AdminMenuItem } from "@/lib/adminDynamicStore";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

export function MenuManagerClient({
  initialCategories,
}: {
  initialCategories: AdminMenuCategory[];
}) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"dishes" | "dishForm" | "categories">("dishes");
  const [categories, setCategories] = useState<AdminMenuCategory[]>(initialCategories);
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Category Form
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  // Dish Form
  const [editingItemId, setEditingItemId] = useState<string | number | undefined>(undefined);
  const [itemCatSlug, setItemCatSlug] = useState(initialCategories[0]?.slug || "veg-starters");
  const [itemName, setItemName] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemNote, setItemNote] = useState("");
  const [itemVeg, setItemVeg] = useState(true);
  const [itemSpicy, setItemSpicy] = useState(false);
  const [itemBestSeller, setItemBestSeller] = useState(false);
  const [itemImage, setItemImage] = useState("");
  const [prices, setPrices] = useState<Array<{ label: string; value: string }>>([
    { label: "Regular", value: "$15.90" },
  ]);
  const [uploading, setUploading] = useState(false);
  const [savingItem, setSavingItem] = useState(false);

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: Array<AdminMenuItem & { catName: string }> = [];
    for (const cat of categories) {
      if (selectedCat !== "all" && cat.slug !== selectedCat) continue;
      for (const item of cat.items) {
        if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
          continue;
        }
        list.push({ ...item, catName: cat.name });
      }
    }
    return list;
  }, [categories, selectedCat, search]);

  const dishPager = usePagination(visibleItems, 4);
  const catPager = usePagination(categories, 4);

  const resetItemForm = () => {
    setEditingItemId(undefined);
    setItemName("");
    setItemDesc("");
    setItemNote("");
    setItemVeg(true);
    setItemSpicy(false);
    setItemBestSeller(false);
    setItemImage("");
    setPrices([{ label: "Regular", value: "$15.90" }]);
  };

  const loadItemForEdit = (item: AdminMenuItem) => {
    setEditingItemId(item.id);
    setItemCatSlug(item.categorySlug || categories[0]?.slug || "");
    setItemName(item.name);
    setItemDesc(item.description);
    setItemNote(item.fullDescriptionNote || "");
    setItemVeg(item.isVeg);
    setItemSpicy(item.isSpicy);
    setItemBestSeller(item.isBestSeller);
    setItemImage(item.localImage || "");
    setPrices(item.prices.length > 0 ? item.prices : [{ label: "Regular", value: "$0.00" }]);
    setTab("dishForm");
  };

  const handleUploadDishImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "dishes");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setItemImage(data.url);
        showToast("Dish image uploaded!", "success");
      } else {
        showToast(data.error || "Upload failed.", "error");
      }
    } catch {
      showToast("Upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setSavingCat(true);
    try {
      const res = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "category",
          payload: { name: catName, slug: catSlug || catName, description: catDesc },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories);
        setCatName("");
        setCatSlug("");
        setCatDesc("");
        showToast("Category saved!", "success");
      } else {
        showToast(data.error || "Failed to save category.", "error");
      }
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (slug: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    const res = await fetch(`/api/admin/menu?kind=category&id=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setCategories(data.categories);
      if (selectedCat === slug) setSelectedCat("all");
      showToast("Category deleted.", "success");
    } else {
      showToast(data.error || "Failed to delete category.", "error");
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !itemCatSlug) {
      showToast("Dish name and category are required.", "error");
      return;
    }
    setSavingItem(true);
    try {
      const res = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "item",
          payload: {
            id: editingItemId,
            categorySlug: itemCatSlug,
            name: itemName,
            description: itemDesc,
            fullDescriptionNote: itemNote || null,
            isVeg: itemVeg,
            isSpicy: itemSpicy,
            isBestSeller: itemBestSeller,
            prices,
            localImage: itemImage || null,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories);
        resetItemForm();
        setTab("dishes");
        showToast(editingItemId ? "Dish updated!" : "Dish added to menu!", "success");
      } else {
        showToast(data.error || "Failed to save dish.", "error");
      }
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteItem = async (id: string | number, name: string) => {
    if (!confirm(`Delete "${name}" from menu?`)) return;
    const res = await fetch(`/api/admin/menu?kind=item&id=${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setCategories(data.categories);
      showToast("Dish deleted.", "success");
    } else {
      showToast(data.error || "Failed to delete dish.", "error");
    }
  };

  return (
    <>
      <div className="adm-toolbar">
        <div>
          <h2>Menu &amp; Dishes Manager</h2>
          <p>Browse paginated dishes, edit categories, and upload food photography.</p>
        </div>
        <div className="adm-toolbar-actions">
          <button
            type="button"
            className="adm-btn adm-btn-primary adm-btn-sm"
            onClick={() => {
              resetItemForm();
              setTab("dishForm");
            }}
          >
            + Add Dish
          </button>
          <a href="/menu" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm">
            Live Menu ↗
          </a>
        </div>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "dishes" ? " active" : ""}`}
          onClick={() => setTab("dishes")}
        >
          Dishes List ({visibleItems.length})
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "dishForm" ? " active" : ""}`}
          onClick={() => setTab("dishForm")}
        >
          {editingItemId !== undefined ? `Editing: ${itemName}` : "Add / Edit Dish"}
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "categories" ? " active" : ""}`}
          onClick={() => setTab("categories")}
        >
          Categories ({categories.length})
        </button>
      </div>

      {tab === "dishes" && (
        <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
          <div
            style={{
              padding: "12px 16px",
              borderBottom: "1px solid var(--adm-border)",
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <select
              className="adm-select"
              style={{ maxWidth: 260 }}
              value={selectedCat}
              onChange={(e) => {
                setSelectedCat(e.target.value);
                dishPager.resetPage();
              }}
            >
              <option value="all">All Categories ({categories.reduce((a, c) => a + c.items.length, 0)})</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.items.length})
                </option>
              ))}
            </select>

            <input
              type="text"
              className="adm-input"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                dishPager.resetPage();
              }}
              style={{ maxWidth: 280 }}
            />
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Badges</th>
                  <th>Prices</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {dishPager.pagedItems.map((item) => (
                  <tr key={String(item.id)}>
                    <td data-label="Dish">
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {item.localImage && (
                          <img
                            src={item.localImage}
                            alt={item.name}
                            style={{ width: 42, height: 42, objectFit: "cover", borderRadius: 7, flexShrink: 0 }}
                          />
                        )}
                        <div>
                          <div style={{ fontWeight: 700 }}>{item.name}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--adm-muted)" }}>
                            {item.description.slice(0, 65)}
                            {item.description.length > 65 ? "…" : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td data-label="Category">{item.catName}</td>
                    <td data-label="Badges">
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        <span className={`adm-badge ${item.isVeg ? "adm-badge-green" : "adm-badge-red"}`}>
                          {item.isVeg ? "VEG" : "NON-VEG"}
                        </span>
                        {item.isSpicy && <span className="adm-badge adm-badge-amber">Spicy</span>}
                        {item.isBestSeller && <span className="adm-badge adm-badge-blue">Best</span>}
                      </div>
                    </td>
                    <td data-label="Prices">
                      {item.prices.map((p) => (
                        <div key={p.label + p.value} style={{ fontSize: "0.8rem" }}>
                          <strong>{p.label}:</strong> {p.value}
                        </div>
                      ))}
                    </td>
                    <td data-label="Actions">
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="adm-btn adm-btn-edit adm-btn-sm"
                          onClick={() => loadItemForEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-danger adm-btn-sm"
                          onClick={() => handleDeleteItem(item.id, item.name)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visibleItems.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: 28, color: "var(--adm-muted)" }}>
                      No dishes match the selected category or search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <AdminPagination
            totalItems={dishPager.totalItems}
            currentPage={dishPager.page}
            pageSize={dishPager.pageSize}
            onPageChange={dishPager.setPage}
            pageSizeOptions={[4, 8, 12]}
            onPageSizeChange={dishPager.setPageSize}
            label="dishes"
          />
        </div>
      )}

      {tab === "dishForm" && (
        <form onSubmit={handleSaveItem} className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <h3 className="adm-card-title">{editingItemId !== undefined ? "Edit Dish" : "Add New Dish"}</h3>
            <div className="adm-toolbar-actions">
              {editingItemId !== undefined && (
                <button
                  type="button"
                  className="adm-btn adm-btn-ghost adm-btn-sm"
                  onClick={() => {
                    resetItemForm();
                    setTab("dishes");
                  }}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={savingItem}>
                {savingItem ? "Saving..." : editingItemId !== undefined ? "Update Dish" : "Save Dish"}
              </button>
            </div>
          </div>

          <div className="adm-grid-3">
            <div className="adm-field">
              <label className="adm-label">Category *</label>
              <select
                className="adm-select"
                value={itemCatSlug}
                onChange={(e) => setItemCatSlug(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="adm-field">
              <label className="adm-label">Dish Name *</label>
              <input
                type="text"
                className="adm-input"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g. Chicken 65"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Dish Image Path</label>
              <input
                type="text"
                className="adm-input"
                value={itemImage}
                onChange={(e) => setItemImage(e.target.value)}
                placeholder="/assets/images/dishes/..."
              />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Description</label>
              <input
                type="text"
                className="adm-input"
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                placeholder="Rich description shown on the menu card..."
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Upload Image File</label>
              <input type="file" accept="image/*" onChange={handleUploadDishImg} disabled={uploading} />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Dietary &amp; Highlight Badges</label>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", paddingTop: 4 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <input type="checkbox" checked={itemVeg} onChange={(e) => setItemVeg(e.target.checked)} />
                  <span>Vegetarian (VEG)</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <input type="checkbox" checked={itemSpicy} onChange={(e) => setItemSpicy(e.target.checked)} />
                  <span>Spicy</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={itemBestSeller}
                    onChange={(e) => setItemBestSeller(e.target.checked)}
                  />
                  <span>Best Seller</span>
                </label>
              </div>
            </div>

            <div className="adm-field" style={{ marginBottom: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <label className="adm-label" style={{ marginBottom: 0 }}>Price Tiers</label>
                <button
                  type="button"
                  className="adm-btn adm-btn-edit adm-btn-sm"
                  onClick={() => setPrices((p) => [...p, { label: "Large", value: "$19.90" }])}
                >
                  + Tier
                </button>
              </div>
              {prices.slice(0, 2).map((pr, idx) => (
                <div key={idx} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                  <input
                    type="text"
                    className="adm-input"
                    placeholder="Label"
                    value={pr.label}
                    onChange={(e) =>
                      setPrices((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                    }
                  />
                  <input
                    type="text"
                    className="adm-input"
                    placeholder="$16.90"
                    value={pr.value}
                    onChange={(e) =>
                      setPrices((prev) => prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))
                    }
                  />
                  {prices.length > 1 && (
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => setPrices((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </form>
      )}

      {tab === "categories" && (
        <div className="adm-grid-2" style={{ alignItems: "start" }}>
          <form onSubmit={handleSaveCategory} className="adm-card" style={{ marginBottom: 0 }}>
            <div className="adm-card-head">
              <h3 className="adm-card-title">Add Menu Category</h3>
            </div>
            <div className="adm-field">
              <label className="adm-label">Category Name *</label>
              <input
                type="text"
                className="adm-input"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Weekend Specials"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Slug (optional)</label>
              <input
                type="text"
                className="adm-input"
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder="weekend-specials"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Category Description (optional)</label>
              <input
                type="text"
                className="adm-input"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
              />
            </div>
            <button type="submit" className="adm-btn adm-btn-gold" disabled={savingCat}>
              {savingCat ? "Saving..." : "+ Add Category"}
            </button>
          </form>

          <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Items</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {catPager.pagedItems.map((c) => (
                    <tr key={c.slug}>
                      <td data-label="Category">
                        <strong>{c.name}</strong>
                        <div style={{ fontSize: "0.74rem", color: "var(--adm-muted)" }}>{c.slug}</div>
                      </td>
                      <td data-label="Items">{c.items.length}</td>
                      <td data-label="Actions">
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className="adm-btn adm-btn-edit adm-btn-sm"
                            onClick={() => {
                              setSelectedCat(c.slug);
                              dishPager.resetPage();
                              setTab("dishes");
                            }}
                          >
                            View Dishes
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn-danger adm-btn-sm"
                            onClick={() => handleDeleteCategory(c.slug, c.name)}
                          >
                            Delete
                          </button>
                        </div>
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
              label="categories"
            />
          </div>
        </div>
      )}
    </>
  );
}
