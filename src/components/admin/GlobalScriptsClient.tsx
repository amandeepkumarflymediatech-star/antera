"use client";

import React, { useState } from "react";
import { useToast } from "@/components/ToastProvider";

interface GlobalScriptsClientProps {
  initialHeader: string;
  initialFooter: string;
}

const SNIPPETS = {
  gtmHead: `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXXX');</script>
<!-- End Google Tag Manager -->`,
  gscMeta: `<meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />`,
  gtmBody: `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXXX"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`,
};

export function GlobalScriptsClient({
  initialHeader,
  initialFooter,
}: GlobalScriptsClientProps) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"head" | "footer">("head");
  const [headerScripts, setHeaderScripts] = useState(initialHeader);
  const [footerScripts, setFooterScripts] = useState(initialFooter);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/scripts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          global_header_scripts: headerScripts,
          global_footer_scripts: footerScripts,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save scripts.", "error");
      } else {
        showToast("Global header & footer scripts saved!", "success");
      }
    } catch {
      showToast("Network error.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <div className="adm-toolbar">
        <div>
          <h2>Global Header &amp; Footer Scripts</h2>
          <p>Paste analytics, verification meta tags, pixels, and chat widgets across all public pages.</p>
        </div>
        <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={saving}>
          {saving ? "Saving..." : "Save Global Scripts"}
        </button>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "head" ? " active" : ""}`}
          onClick={() => setTab("head")}
        >
          Header Scripts (&lt;head&gt;) {headerScripts.trim() ? "• Active" : ""}
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "footer" ? " active" : ""}`}
          onClick={() => setTab("footer")}
        >
          Footer Scripts (&lt;/body&gt;) {footerScripts.trim() ? "• Active" : ""}
        </button>
      </div>

      {tab === "head" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <div>
              <h3 className="adm-card-title">Global Header Scripts (&lt;head&gt;)</h3>
              <p style={{ color: "var(--adm-muted)", fontSize: "0.82rem", margin: "2px 0 0" }}>
                Supports <code>&lt;script&gt;</code>, <code>&lt;meta&gt;</code>, <code>&lt;link&gt;</code>, and <code>&lt;style&gt;</code> tags.
              </p>
            </div>
            <div className="adm-toolbar-actions">
              <button
                type="button"
                className="adm-btn adm-btn-edit adm-btn-sm"
                onClick={() => setHeaderScripts((p) => (p ? `${p}\n${SNIPPETS.gtmHead}` : SNIPPETS.gtmHead))}
              >
                + GTM Snippet
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-edit adm-btn-sm"
                onClick={() => setHeaderScripts((p) => (p ? `${p}\n${SNIPPETS.gscMeta}` : SNIPPETS.gscMeta))}
              >
                + Search Console Meta
              </button>
            </div>
          </div>
          <textarea
            className="adm-textarea adm-code"
            rows={10}
            value={headerScripts}
            onChange={(e) => setHeaderScripts(e.target.value)}
            placeholder="Paste <script>...</script> or <meta ... /> tags for <head>..."
          />
        </div>
      )}

      {tab === "footer" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-card-head">
            <div>
              <h3 className="adm-card-title">Global Footer Scripts (before &lt;/body&gt;)</h3>
              <p style={{ color: "var(--adm-muted)", fontSize: "0.82rem", margin: "2px 0 0" }}>
                Ideal for GTM <code>&lt;noscript&gt;</code>, chat widgets, and tracking pixels.
              </p>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-edit adm-btn-sm"
              onClick={() => setFooterScripts((p) => (p ? `${p}\n${SNIPPETS.gtmBody}` : SNIPPETS.gtmBody))}
            >
              + GTM Noscript
            </button>
          </div>
          <textarea
            className="adm-textarea adm-code"
            rows={10}
            value={footerScripts}
            onChange={(e) => setFooterScripts(e.target.value)}
            placeholder="Paste <script>...</script> or <noscript>...</noscript> tags for footer..."
          />
        </div>
      )}
    </form>
  );
}
