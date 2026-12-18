"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  buildDefaultFaqSection,
  FAQ_PAGE_OPTIONS,
  type FaqSectionConfig,
} from "@/lib/faqConfig";
import type { FaqRecord } from "@/lib/faqStore";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

export function FaqManagerClient({
  initialFaqs,
  initialSections,
}: {
  initialFaqs: FaqRecord[];
  initialSections: Record<string, FaqSectionConfig>;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [tab, setTab] = useState<"list" | "section" | "form">("list");
  const [faqs, setFaqs] = useState<FaqRecord[]>(initialFaqs);
  const [sections, setSections] = useState<Record<string, FaqSectionConfig>>(initialSections);
  const [selectedPageKey, setSelectedPageKey] = useState<string>("home");
  const [showAllPages, setShowAllPages] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Per-page FAQ Section Header form
  const [sectionDraft, setSectionDraft] = useState<FaqSectionConfig>(
    () => initialSections.home || buildDefaultFaqSection("home")
  );
  const [savingSection, setSavingSection] = useState(false);

  // Individual FAQ Create / Edit form
  const [editingId, setEditingId] = useState<string | number | undefined>(undefined);
  const [pageKey, setPageKey] = useState<string>("home");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const selectedPageOption =
    FAQ_PAGE_OPTIONS.find((p) => p.key === selectedPageKey) || FAQ_PAGE_OPTIONS[0];

  const selectPage = (key: string) => {
    setSelectedPageKey(key);
    setShowAllPages(false);
    setSectionDraft(sections[key] || buildDefaultFaqSection(key));
    setPageKey(key);
    pager.resetPage();
  };

  const visibleFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((f) => {
      if (!showAllPages && f.pageKey !== selectedPageKey) return false;
      if (
        q &&
        !f.question.toLowerCase().includes(q) &&
        !f.answer.toLowerCase().includes(q) &&
        !f.pageKey.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [faqs, showAllPages, selectedPageKey, search]);

  const pager = usePagination(visibleFaqs, 4);
  const pagePillPager = usePagination(FAQ_PAGE_OPTIONS, 5);

  const resetForm = (targetKey = selectedPageKey) => {
    setEditingId(undefined);
    setPageKey(targetKey);
    setQuestion("");
    setAnswer("");
    setSortOrder("0");
    setIsActive(true);
  };

  const loadForEdit = (item: FaqRecord) => {
    setEditingId(item.id);
    setPageKey(item.pageKey);
    setQuestion(item.question);
    setAnswer(item.answer);
    setSortOrder(String(item.sortOrder ?? 0));
    setIsActive(item.isActive);
    setTab("form");
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSection(true);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "section",
          section: { ...sectionDraft, pageKey: selectedPageKey },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save section settings.", "error");
        return;
      }
      if (data.sections) {
        setSections(data.sections);
        setSectionDraft(data.sections[selectedPageKey] || sectionDraft);
      }
      router.refresh();
      showToast(`Saved FAQ section settings for ${selectedPageOption.label}!`, "success");
    } catch {
      showToast("Network error while saving section.", "error");
    } finally {
      setSavingSection(false);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      showToast("Question and answer are required.", "error");
      return;
    }
    setSaving(true);
    try {
      const isEdit = editingId !== undefined;
      const res = await fetch("/api/admin/faqs", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "faq",
          id: editingId,
          pageKey,
          question,
          answer,
          sortOrder: Number(sortOrder) || 0,
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save FAQ.", "error");
        return;
      }
      if (Array.isArray(data.faqs)) setFaqs(data.faqs);
      setSelectedPageKey(pageKey);
      setShowAllPages(false);
      resetForm(pageKey);
      setTab("list");
      router.refresh();
      showToast(isEdit ? "FAQ updated!" : "FAQ added!", "success");
    } catch {
      showToast("Network error while saving FAQ.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    const res = await fetch(`/api/admin/faqs?id=${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (Array.isArray(data.faqs)) setFaqs(data.faqs);
      else setFaqs((prev) => prev.filter((f) => String(f.id) !== String(id)));
      setConfirmDeleteId(null);
      router.refresh();
      showToast("FAQ removed.", "success");
    } else {
      showToast(data.error || "Failed to delete FAQ.", "error");
    }
  };

  return (
    <>
      <div className="adm-toolbar">
        <div>
          <h2>Dynamic Page FAQs ({faqs.length})</h2>
          <p>Select any website page to customize its FAQ section heading, visibility, and questions.</p>
        </div>
        <div className="adm-toolbar-actions">
          <a
            href={selectedPageOption.route}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-ghost adm-btn-sm"
          >
            View {selectedPageOption.label} ↗
          </a>
          <button
            type="button"
            className="adm-btn adm-btn-primary adm-btn-sm"
            onClick={() => {
              resetForm(selectedPageKey);
              setTab("form");
            }}
          >
            + Add FAQ to {selectedPageOption.label}
          </button>
        </div>
      </div>

      {/* Particular Page Selector Bar */}
      <div className="adm-card" style={{ padding: "12px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <span className="adm-label" style={{ marginBottom: 0 }}>
            Select Particular Page Section
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className={`adm-pill${showAllPages ? " active" : ""}`}
              onClick={() => {
                setShowAllPages((prev) => !prev);
                setTab("list");
                pager.resetPage();
              }}
            >
              {showAllPages ? "Showing All Pages" : "Show All Pages"}
            </button>
            <AdminPagination
              compact
              totalItems={pagePillPager.totalItems}
              currentPage={pagePillPager.page}
              pageSize={pagePillPager.pageSize}
              onPageChange={pagePillPager.setPage}
              label="pages"
            />
          </div>
        </div>

        <div className="adm-pills" style={{ marginBottom: 0 }}>
          {pagePillPager.pagedItems.map((opt) => {
            const count = faqs.filter((f) => f.pageKey === opt.key).length;
            const sec = sections[opt.key];
            const isSelected = !showAllPages && selectedPageKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                className={`adm-pill${isSelected ? " active" : ""}`}
                onClick={() => selectPage(opt.key)}
              >
                {opt.label} ({count}){sec && !sec.enabled ? " • Off" : ""}
              </button>
            );
          })}
        </div>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "list" ? " active" : ""}`}
          onClick={() => setTab("list")}
        >
          1. FAQs ({visibleFaqs.length})
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "section" ? " active" : ""}`}
          onClick={() => {
            setSectionDraft(sections[selectedPageKey] || buildDefaultFaqSection(selectedPageKey));
            setTab("section");
          }}
        >
          2. {selectedPageOption.label} Section Settings
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "form" ? " active" : ""}`}
          onClick={() => setTab("form")}
        >
          {editingId !== undefined ? "3. Edit FAQ" : "3. Add / Edit FAQ"}
        </button>
      </div>

      {tab === "list" && (
        <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
          <div
            style={{
              padding: "10px 16px",
              borderBottom: "1px solid var(--adm-border)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <div style={{ fontSize: "0.84rem" }}>
              {showAllPages ? (
                <strong>All Website Pages</strong>
              ) : (
                <>
                  <strong>{selectedPageOption.label}</strong> ({selectedPageOption.route}) ·{" "}
                  <span
                    className={`adm-badge ${
                      (sections[selectedPageKey]?.enabled ?? true) ? "adm-badge-green" : "adm-badge-red"
                    }`}
                  >
                    {(sections[selectedPageKey]?.enabled ?? true) ? "Section Visible" : "Section Hidden"}
                  </span>
                </>
              )}
            </div>

            <input
              type="text"
              className="adm-input"
              placeholder="Search questions or answers..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pager.resetPage();
              }}
              style={{ maxWidth: 260 }}
            />
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Page</th>
                  <th>Question &amp; Answer</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pager.pagedItems.map((faq) => {
                  const key = String(faq.id);
                  return (
                    <tr key={key}>
                      <td data-label="Page">
                        <span className="adm-badge adm-badge-blue">{faq.pageKey}</span>
                      </td>
                      <td data-label="Question">
                        <div style={{ fontWeight: 700, color: "var(--adm-ink)" }}>{faq.question}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--adm-muted)", marginTop: 2 }}>
                          {faq.answer.slice(0, 95)}
                          {faq.answer.length > 95 ? "…" : ""}
                        </div>
                      </td>
                      <td data-label="Status">
                        <span className={`adm-badge ${faq.isActive ? "adm-badge-green" : "adm-badge-amber"}`}>
                          {faq.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td data-label="Order">{faq.sortOrder}</td>
                      <td data-label="Actions">
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="adm-btn adm-btn-edit adm-btn-sm"
                            onClick={() => loadForEdit(faq)}
                          >
                            Edit
                          </button>
                          {confirmDeleteId === key ? (
                            <>
                              <button
                                type="button"
                                className="adm-btn adm-btn-danger adm-btn-sm"
                                onClick={() => handleDelete(faq.id)}
                              >
                                Confirm?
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
                              onClick={() => setConfirmDeleteId(key)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {visibleFaqs.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: 28, color: "var(--adm-muted)" }}>
                      No FAQs added for <strong>{selectedPageOption.label}</strong> yet. Click &ldquo;+ Add FAQ to{" "}
                      {selectedPageOption.label}&rdquo; to display an FAQ section on this page.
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
            label="FAQs"
          />
        </div>
      )}

      {tab === "section" && (
        <form onSubmit={handleSaveSection} className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <div>
              <h3 className="adm-card-title">
                {selectedPageOption.label} ({selectedPageOption.route}) — FAQ Section Settings
              </h3>
              <p style={{ margin: "2px 0 0", fontSize: "0.82rem", color: "var(--adm-muted)" }}>
                Customize the heading, subtitle, intro copy, or hide the FAQ section specifically for this page.
              </p>
            </div>
            <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={savingSection}>
              {savingSection ? "Saving..." : "Save Section Settings"}
            </button>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Section Subtitle (Kicker)</label>
              <input
                type="text"
                className="adm-input"
                value={sectionDraft.subtitle}
                onChange={(e) => setSectionDraft({ ...sectionDraft, subtitle: e.target.value })}
                placeholder="e.g. Got Questions?"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Section Main Heading *</label>
              <input
                type="text"
                className="adm-input"
                required
                value={sectionDraft.title}
                onChange={(e) => setSectionDraft({ ...sectionDraft, title: e.target.value })}
                placeholder="e.g. Frequently Asked Questions"
              />
            </div>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Section Intro Description (optional)</label>
              <input
                type="text"
                className="adm-input"
                value={sectionDraft.description}
                onChange={(e) => setSectionDraft({ ...sectionDraft, description: e.target.value })}
                placeholder="Optional short intro text below heading..."
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Section Visibility on {selectedPageOption.route}</label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 8, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={sectionDraft.enabled}
                  onChange={(e) => setSectionDraft({ ...sectionDraft, enabled: e.target.checked })}
                />
                <span>Show FAQ Section &amp; FAQPage JSON-LD on {selectedPageOption.label}</span>
              </label>
            </div>
          </div>
        </form>
      )}

      {tab === "form" && (
        <form onSubmit={handleSaveFaq} className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <h3 className="adm-card-title">{editingId !== undefined ? "Edit FAQ" : "Add New FAQ"}</h3>
            <div className="adm-toolbar-actions">
              {editingId !== undefined && (
                <button
                  type="button"
                  className="adm-btn adm-btn-ghost adm-btn-sm"
                  onClick={() => {
                    resetForm(selectedPageKey);
                    setTab("list");
                  }}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={saving}>
                {saving ? "Saving..." : editingId !== undefined ? "Update FAQ" : "Save FAQ"}
              </button>
            </div>
          </div>

          <div className="adm-grid-3">
            <div className="adm-field">
              <label className="adm-label">Target Page *</label>
              <select
                className="adm-select"
                value={pageKey}
                onChange={(e) => setPageKey(e.target.value)}
              >
                {FAQ_PAGE_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label} ({opt.route})
                  </option>
                ))}
              </select>
            </div>
            <div className="adm-field">
              <label className="adm-label">Display Order</label>
              <input
                type="number"
                className="adm-input"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Visibility</label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 8, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span>Active on public page &amp; FAQ Schema</span>
              </label>
            </div>
          </div>

          <div className="adm-field">
            <label className="adm-label">Question *</label>
            <input
              type="text"
              className="adm-input"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Do you serve 100% Halal meat?"
            />
          </div>

          <div className="adm-field" style={{ marginBottom: 0 }}>
            <label className="adm-label">Answer *</label>
            <textarea
              className="adm-textarea"
              rows={4}
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Detailed FAQ answer (automatically synced with FAQPage JSON-LD schema)..."
            />
          </div>
        </form>
      )}
    </>
  );
}
