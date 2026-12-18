"use client";

import React, { useMemo, useState } from "react";
import type { CrawlConfig, SitemapChangeFreq } from "@/lib/crawlStore";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

interface CrawlPreviewData {
  robots: string;
  llms: string;
  sitemapCount: number;
  sitemapSampleUrls: Array<{
    url: string;
    priority: number;
    changeFrequency: string;
  }>;
}

export function CrawlManagerClient({
  initialConfig,
  initialDefaults,
  initialPreview,
}: {
  initialConfig: CrawlConfig;
  initialDefaults: { robots: string; llms: string };
  initialPreview: CrawlPreviewData;
}) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"sitemap" | "robots" | "llms">("sitemap");
  const [sitemapSubTab, setSitemapSubTab] = useState<"urls" | "rules" | "extra">("urls");
  const [config, setConfig] = useState<CrawlConfig>(initialConfig);
  const [defaults, setDefaults] = useState(initialDefaults);
  const [preview, setPreview] = useState(initialPreview);
  const [excludedText, setExcludedText] = useState(initialConfig.sitemapExcludedPaths.join("\n"));
  const [newExtraPath, setNewExtraPath] = useState("");
  const [newExtraFreq, setNewExtraFreq] = useState<SitemapChangeFreq>("monthly");
  const [newExtraPriority, setNewExtraPriority] = useState("0.7");
  const [urlSearch, setUrlSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredSitemapUrls = useMemo(() => {
    const q = urlSearch.trim().toLowerCase();
    if (!q) return preview.sitemapSampleUrls;
    return preview.sitemapSampleUrls.filter((u) => u.url.toLowerCase().includes(q));
  }, [preview.sitemapSampleUrls, urlSearch]);

  const sitemapPager = usePagination(filteredSitemapUrls, 5);
  const extraUrlsPager = usePagination(config.sitemapExtraUrls, 4);

  const robotsLines = useMemo(() => preview.robots.split(/\r?\n/), [preview.robots]);
  const robotsPager = usePagination(robotsLines, 12);

  const llmsLines = useMemo(() => preview.llms.split(/\r?\n/), [preview.llms]);
  const llmsPager = usePagination(llmsLines, 10);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const payload: CrawlConfig = {
        ...config,
        sitemapExcludedPaths: excludedText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/admin/crawl", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save crawl settings.", "error");
        return;
      }
      setConfig(data.config);
      setDefaults(data.defaults);
      setPreview(data.preview);
      setExcludedText((data.config.sitemapExcludedPaths || []).join("\n"));
      showToast("Dynamic sitemap.xml, robots.txt, and llms.txt settings saved!", "success");
    } catch {
      showToast("Network error while saving settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  const addExtraUrl = () => {
    if (!newExtraPath.trim()) {
      showToast("Enter a URL path (e.g. /special-menu).", "error");
      return;
    }
    setConfig((prev) => ({
      ...prev,
      sitemapExtraUrls: [
        ...prev.sitemapExtraUrls,
        {
          path: newExtraPath.trim(),
          changeFrequency: newExtraFreq,
          priority: Math.max(0.1, Math.min(1.0, Number(newExtraPriority) || 0.7)),
        },
      ],
    }));
    setNewExtraPath("");
  };

  const removeExtraUrl = (idx: number) => {
    setConfig((prev) => ({
      ...prev,
      sitemapExtraUrls: prev.sitemapExtraUrls.filter((_, i) => i !== idx),
    }));
  };

  return (
    <form onSubmit={handleSave}>
      <div className="adm-toolbar">
        <div>
          <h2>Dynamic Crawl &amp; AI Endpoints</h2>
          <p>Live dynamic generation for sitemap.xml, robots.txt, and llms.txt / llms.text.</p>
        </div>
        <div className="adm-toolbar-actions">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm">
            /sitemap.xml ↗
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm">
            /robots.txt ↗
          </a>
          <a href="/llms.txt" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm">
            /llms.txt ↗
          </a>
          <a href="/llms.text" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm">
            /llms.text ↗
          </a>
          <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "sitemap" ? " active" : ""}`}
          onClick={() => setTab("sitemap")}
        >
          sitemap.xml ({preview.sitemapCount} URLs)
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "robots" ? " active" : ""}`}
          onClick={() => setTab("robots")}
        >
          robots.txt ({config.robotsMode === "custom" ? "Custom" : "Auto"})
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "llms" ? " active" : ""}`}
          onClick={() => setTab("llms")}
        >
          llms.txt / llms.text ({config.llmsMode === "custom" ? "Custom" : "Live Sync"})
        </button>
      </div>

      {tab === "sitemap" && (
        <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--adm-border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div className="adm-pills" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`adm-pill${sitemapSubTab === "urls" ? " active" : ""}`}
                onClick={() => setSitemapSubTab("urls")}
              >
                Live URLs ({preview.sitemapCount})
              </button>
              <button
                type="button"
                className={`adm-pill${sitemapSubTab === "rules" ? " active" : ""}`}
                onClick={() => setSitemapSubTab("rules")}
              >
                Inclusion Rules &amp; Base URL
              </button>
              <button
                type="button"
                className={`adm-pill${sitemapSubTab === "extra" ? " active" : ""}`}
                onClick={() => setSitemapSubTab("extra")}
              >
                Extra URLs ({config.sitemapExtraUrls.length})
              </button>
            </div>

            {sitemapSubTab === "urls" && (
              <input
                type="text"
                className="adm-input"
                style={{ maxWidth: 260 }}
                placeholder="Filter URLs..."
                value={urlSearch}
                onChange={(e) => {
                  setUrlSearch(e.target.value);
                  sitemapPager.resetPage();
                }}
              />
            )}
          </div>

          {sitemapSubTab === "urls" && (
            <>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>URL</th>
                      <th>ChangeFreq</th>
                      <th>Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sitemapPager.pagedItems.map((entry) => (
                      <tr key={entry.url}>
                        <td data-label="URL" style={{ wordBreak: "break-all" }}>{entry.url}</td>
                        <td data-label="Freq">{entry.changeFrequency}</td>
                        <td data-label="Priority">{entry.priority}</td>
                      </tr>
                    ))}
                    {filteredSitemapUrls.length === 0 && (
                      <tr>
                        <td colSpan={3} style={{ textAlign: "center", padding: 24, color: "var(--adm-muted)" }}>
                          No matching sitemap URLs found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <AdminPagination
                totalItems={sitemapPager.totalItems}
                currentPage={sitemapPager.page}
                pageSize={sitemapPager.pageSize}
                onPageChange={sitemapPager.setPage}
                onPageSizeChange={sitemapPager.setPageSize}
                label="URLs"
              />
            </>
          )}

          {sitemapSubTab === "rules" && (
            <div style={{ padding: 18 }}>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Canonical Site Base URL</label>
                  <input
                    type="url"
                    className="adm-input"
                    value={config.baseUrl}
                    onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
                    placeholder="https://antera.com.au"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Dynamic Sources</label>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingTop: 4 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={config.sitemapIncludeMenuCategories}
                        onChange={(e) =>
                          setConfig({ ...config, sitemapIncludeMenuCategories: e.target.checked })
                        }
                      />
                      <span>Include live Menu Category URLs</span>
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={config.sitemapIncludeBlogs}
                        onChange={(e) => setConfig({ ...config, sitemapIncludeBlogs: e.target.checked })}
                      />
                      <span>Include published Blog posts</span>
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={config.sitemapIncludeImages}
                        onChange={(e) => setConfig({ ...config, sitemapIncludeImages: e.target.checked })}
                      />
                      <span>Include dish &amp; gallery image tags</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-field" style={{ marginBottom: 0 }}>
                <label className="adm-label">Excluded Paths (one per line; SEO noindex routes are auto-excluded)</label>
                <textarea
                  className="adm-textarea adm-code"
                  rows={3}
                  placeholder="/private-offer"
                  value={excludedText}
                  onChange={(e) => setExcludedText(e.target.value)}
                />
              </div>
            </div>
          )}

          {sitemapSubTab === "extra" && (
            <div style={{ padding: 16 }}>
              <div className="adm-grid-2" style={{ gap: 10, marginBottom: 12 }}>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="/diwali-special"
                  value={newExtraPath}
                  onChange={(e) => setNewExtraPath(e.target.value)}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <select
                    className="adm-select"
                    value={newExtraFreq}
                    onChange={(e) => setNewExtraFreq(e.target.value as SitemapChangeFreq)}
                  >
                    <option value="daily">daily</option>
                    <option value="weekly">weekly</option>
                    <option value="monthly">monthly</option>
                    <option value="yearly">yearly</option>
                  </select>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="1.0"
                    className="adm-input"
                    style={{ width: 80 }}
                    value={newExtraPriority}
                    onChange={(e) => setNewExtraPriority(e.target.value)}
                  />
                  <button type="button" className="adm-btn adm-btn-gold" onClick={addExtraUrl}>
                    Add
                  </button>
                </div>
              </div>

              {config.sitemapExtraUrls.length === 0 ? (
                <p style={{ margin: 0, color: "var(--adm-muted)", fontSize: "0.86rem" }}>
                  No extra custom URLs added yet.
                </p>
              ) : (
                <>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Path</th>
                          <th>Freq</th>
                          <th>Priority</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {extraUrlsPager.pagedItems.map((u, idx) => {
                          const realIdx = (extraUrlsPager.page - 1) * extraUrlsPager.pageSize + idx;
                          return (
                            <tr key={`${u.path}-${realIdx}`}>
                              <td data-label="Path"><strong>{u.path}</strong></td>
                              <td data-label="Freq">{u.changeFrequency}</td>
                              <td data-label="Priority">{u.priority}</td>
                              <td data-label="Action">
                                <button
                                  type="button"
                                  className="adm-btn adm-btn-danger adm-btn-sm"
                                  onClick={() => removeExtraUrl(realIdx)}
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <AdminPagination
                    compact
                    totalItems={extraUrlsPager.totalItems}
                    currentPage={extraUrlsPager.page}
                    pageSize={extraUrlsPager.pageSize}
                    onPageChange={extraUrlsPager.setPage}
                    label="extra URLs"
                  />
                </>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "robots" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <h3 className="adm-card-title">Dynamic robots.txt</h3>
            <button
              type="button"
              className="adm-btn adm-btn-ghost adm-btn-sm"
              onClick={() =>
                setConfig({
                  ...config,
                  robotsMode: "custom",
                  robotsCustom: defaults.robots,
                })
              }
            >
              Copy Default to Custom Editor
            </button>
          </div>

          <div className="adm-field">
            <label className="adm-label">Generation Mode</label>
            <select
              className="adm-select"
              value={config.robotsMode}
              onChange={(e) =>
                setConfig({
                  ...config,
                  robotsMode: e.target.value === "custom" ? "custom" : "auto",
                  robotsCustom:
                    e.target.value === "custom" && !config.robotsCustom.trim()
                      ? defaults.robots
                      : config.robotsCustom,
                })
              }
            >
              <option value="auto">Auto-Generated (Google + AI crawlers, blocks /admin &amp; /api)</option>
              <option value="custom">Custom robots.txt Content</option>
            </select>
          </div>

          {config.robotsMode === "custom" ? (
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Custom robots.txt</label>
              <textarea
                className="adm-textarea adm-code"
                rows={10}
                value={config.robotsCustom}
                onChange={(e) => setConfig({ ...config, robotsCustom: e.target.value })}
              />
            </div>
          ) : (
            <div>
              <pre className="adm-pre adm-code">{robotsPager.pagedItems.join("\n")}</pre>
              <AdminPagination
                compact
                totalItems={robotsPager.totalItems}
                currentPage={robotsPager.page}
                pageSize={robotsPager.pageSize}
                onPageChange={robotsPager.setPage}
                label="lines"
              />
            </div>
          )}
        </div>
      )}

      {tab === "llms" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <h3 className="adm-card-title">Dynamic llms.txt &amp; /llms.text</h3>
            <button
              type="button"
              className="adm-btn adm-btn-ghost adm-btn-sm"
              onClick={() =>
                setConfig({
                  ...config,
                  llmsMode: "custom",
                  llmsCustom: defaults.llms,
                })
              }
            >
              Copy Live Sync to Custom Editor
            </button>
          </div>

          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Generation Mode</label>
              <select
                className="adm-select"
                value={config.llmsMode}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    llmsMode: e.target.value === "custom" ? "custom" : "auto",
                    llmsCustom:
                      e.target.value === "custom" && !config.llmsCustom.trim()
                        ? defaults.llms
                        : config.llmsCustom,
                  })
                }
              >
                <option value="auto">Live Auto-Sync (Menu, Blogs, SEO &amp; Settings)</option>
                <option value="custom">Custom Markdown Override</option>
              </select>
            </div>

            {config.llmsMode === "auto" && (
              <div className="adm-field">
                <label className="adm-label">Extra Instructions for AI Assistants</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="e.g. Free parking on site. Group bookings 10+ via /catering."
                  value={config.llmsExtraNotes}
                  onChange={(e) => setConfig({ ...config, llmsExtraNotes: e.target.value })}
                />
              </div>
            )}
          </div>

          {config.llmsMode === "auto" ? (
            <div>
              <pre className="adm-pre adm-code">{llmsPager.pagedItems.join("\n")}</pre>
              <AdminPagination
                compact
                totalItems={llmsPager.totalItems}
                currentPage={llmsPager.page}
                pageSize={llmsPager.pageSize}
                onPageChange={llmsPager.setPage}
                label="lines"
              />
            </div>
          ) : (
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Custom llms.txt Markdown</label>
              <textarea
                className="adm-textarea adm-code"
                rows={11}
                value={config.llmsCustom}
                onChange={(e) => setConfig({ ...config, llmsCustom: e.target.value })}
              />
            </div>
          )}
        </div>
      )}
    </form>
  );
}
