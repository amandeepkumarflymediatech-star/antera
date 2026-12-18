"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MENU_CATEGORIES } from "@/data/site";
import { CategoryIcon } from "./CategoryIcon";

export interface MenuPrice {
  label: string;
  value: string;
}

export interface MenuItem {
  name: string;
  description: string;
  fullDescriptionNote: string | null;
  dataDescription: string | null;
  isVeg: boolean;
  isSpicy: boolean;
  isBestSeller: boolean;
  badges: string[];
  prices: MenuPrice[];
  image: string | null;
  localImage: string | null;
  imageAlt: string;
}

export interface MenuCategory {
  id: string | null;
  name: string;
  description: string | null;
  itemCount: number;
  items: MenuItem[];
}

export function MenuClient({ categories }: { categories: MenuCategory[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";
  const selectedFilter = searchParams.get("filter") || "all";

  const [query, setQuery] = useState("");
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const setFilter = (filter: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (filter === "all") params.delete("filter");
    else params.set("filter", filter);
    const qs = params.toString();
    router.push(qs ? `/menu?${qs}` : "/menu");
  };

  const setCategory = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!slug) params.delete("category");
    else params.set("category", slug);
    const qs = params.toString();
    router.push(qs ? `/menu?${qs}` : "/menu");
  };

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((cat) => {
        if (!selectedCategory) return true;
        return cat.id === `cat-${selectedCategory}`;
      })
      .map((cat) => {
        const items = cat.items.filter((item) => {
          if (selectedFilter === "veg" && !item.isVeg) return false;
          if (selectedFilter === "nonveg" && item.isVeg) return false;
          if (selectedFilter === "spicy" && !item.isSpicy) return false;
          if (selectedFilter === "best_seller" && !item.isBestSeller) return false;
          if (q) {
            const hay = `${item.name} ${item.description} ${item.dataDescription || ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });
        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [categories, query, selectedCategory, selectedFilter]);

  const toggleExpand = (key: string) => {
    setExpandedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="menu-page" id="menu">
      <div
        style={{
          background: "var(--nav-bg)",
          padding: "40px 0",
          textAlign: "center",
          marginTop: 0,
          borderBottom: "2px solid rgba(200,166,70,0.3)",
        }}
      >
        <p style={{ color: "var(--gold)", fontSize: "0.8rem", letterSpacing: "4px", textTransform: "uppercase", marginBottom: 8 }}>
          Explore
        </p>
        <h1 style={{ color: "#fff", fontFamily: "'Cinzel',serif", fontSize: "clamp(2rem,4vw,3rem)" }}>
          Our <span className="shimmer-text">Menu</span>
        </h1>
        <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", marginTop: 10 }}>
          <Link href="/" style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.85rem" }}>
            Home
          </Link>
          <span style={{ color: "var(--gold)" }}>›</span>
          <span style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.85rem" }}>Menu</span>
        </div>
      </div>

      <div className="container" style={{ marginTop: 48, paddingBottom: 80 }}>
        <div style={{ maxWidth: 600, margin: "0 auto 28px" }}>
          <div className="menu-search-wrap">
            <svg className="menu-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              id="menu-search"
              className="menu-search"
              placeholder="Search dishes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="menu-filters" style={{ justifyContent: "center", marginBottom: 40 }}>
          <button
            type="button"
            className={`filter-btn${selectedFilter === "all" && !selectedCategory ? " active" : ""}`}
            onClick={() => router.push("/menu")}
          >
            All Items
          </button>
          <button
            type="button"
            className={`filter-btn${selectedFilter === "veg" ? " active" : ""}`}
            onClick={() => setFilter("veg")}
          >
            🌿 Vegetarian
          </button>
          <button
            type="button"
            className={`filter-btn${selectedFilter === "nonveg" ? " active" : ""}`}
            onClick={() => setFilter("nonveg")}
          >
            🍖 Non-Veg
          </button>
          <button
            type="button"
            className={`filter-btn${selectedFilter === "spicy" ? " active" : ""}`}
            onClick={() => setFilter("spicy")}
          >
            🌶 Spicy
          </button>
          <button
            type="button"
            className={`filter-btn${selectedFilter === "best_seller" ? " active" : ""}`}
            onClick={() => setFilter("best_seller")}
          >
            ★ Best Sellers
          </button>
        </div>

        <div className="menu-layout">
          <aside className="menu-sidebar">
            <div className="menu-sidebar-title">Categories</div>
            <button
              type="button"
              className={`sidebar-cat-link${!selectedCategory ? " active" : ""}`}
              onClick={() => setCategory("")}
            >
              <span>All Categories</span>
            </button>
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                className={`sidebar-cat-link${selectedCategory === cat.slug ? " active" : ""}`}
                onClick={() => setCategory(cat.slug)}
              >
                <CategoryIcon slug={cat.slug} />
                <span>{cat.name}</span>
              </button>
            ))}
            <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid rgba(200,166,70,0.2)" }}>
              <Link href="/reservation" className="btn btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: "0.75rem" }}>
                Reserve Table
              </Link>
            </div>
          </aside>

          <main>
            {filteredCategories.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--card-bg)", borderRadius: 16 }}>
                <h2 style={{ marginBottom: 12 }}>No matching dishes found</h2>
                <p style={{ color: "#666", marginBottom: 24 }}>
                  Try clearing your search or selecting another filter.
                </p>
                <button type="button" className="btn btn-primary" onClick={() => { setQuery(""); router.push("/menu"); }}>
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredCategories.map((cat) => {
                const slug = (cat.id || "").replace(/^cat-/, "");
                return (
                  <section key={cat.id || cat.name} className="menu-category-section" id={cat.id || undefined}>
                    <div className="menu-cat-heading">
                      <CategoryIcon slug={slug} />
                      <div>
                        <h2>{cat.name}</h2>
                        {cat.description && <p style={{ color: "#666", fontSize: "0.85rem" }}>{cat.description}</p>}
                      </div>
                    </div>
                    <div className="menu-items-grid">
                      {cat.items.map((item) => {
                        const key = `${cat.id}-${item.name}`;
                        const isExpanded = !!expandedItems[key];
                        const shortDesc =
                          item.fullDescriptionNote && item.description.includes(item.fullDescriptionNote)
                            ? item.description.replace(item.fullDescriptionNote, "").trim()
                            : item.description;

                        return (
                          <div key={key} className="menu-item-card">
                            <div className="menu-item-img">
                              {item.localImage && (
                                <img src={item.localImage} alt={item.imageAlt || item.name} loading="lazy" />
                              )}
                              <div className="item-badges">
                                {item.badges.map((badge) => (
                                  <span
                                    key={badge}
                                    className={`badge ${
                                      badge === "VEG"
                                        ? "badge-veg"
                                        : badge.includes("NON")
                                        ? "badge-nonveg"
                                        : badge.includes("🌶")
                                        ? "badge-hot"
                                        : "badge-best"
                                    }`}
                                  >
                                    {badge}
                                  </span>
                                ))}
                              </div>
                              {item.isBestSeller && <span className="best-ribbon">Best Seller</span>}
                            </div>
                            <div className="menu-item-body">
                              <h3 className="menu-item-name">{item.name}</h3>
                              <p className={`menu-item-desc${isExpanded ? " expanded" : ""}`}>
                                {shortDesc}
                                {item.fullDescriptionNote && (
                                  <>
                                    {" "}
                                    <button
                                      type="button"
                                      className="view-description"
                                      onClick={() => toggleExpand(key)}
                                    >
                                      View More
                                    </button>
                                    <span className="full-description"> {item.fullDescriptionNote}</span>
                                  </>
                                )}
                              </p>
                              <div className="menu-item-prices">
                                {item.prices.map((p) => (
                                  <div className="price-tag" key={`${p.label}-${p.value}`}>
                                    <span className="pl">{p.label}</span>
                                    <span className="pv">{p.value}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
