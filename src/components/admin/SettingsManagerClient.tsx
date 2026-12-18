"use client";

import React, { useState } from "react";
import type { BusinessSettings } from "@/lib/adminDynamicStore";
import { useToast } from "@/components/ToastProvider";

export function SettingsManagerClient({
  initialSettings,
}: {
  initialSettings: BusinessSettings;
}) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"contact" | "links">("contact");
  const [form, setForm] = useState<BusinessSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast("Site settings saved!", "success");
      } else {
        showToast("Failed to save settings.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <div className="adm-toolbar">
        <div>
          <h2>Site Settings &amp; Business Info</h2>
          <p>Manage restaurant contact details, opening hours, ordering links, and analytics ID.</p>
        </div>
        <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab${tab === "contact" ? " active" : ""}`}
          onClick={() => setTab("contact")}
        >
          1. Contact &amp; Opening Hours
        </button>
        <button
          type="button"
          className={`adm-tab${tab === "links" ? " active" : ""}`}
          onClick={() => setTab("links")}
        >
          2. Ordering, Socials &amp; Analytics
        </button>
      </div>

      {tab === "contact" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-grid-2">
            <div className="adm-field">
              <label className="adm-label">Restaurant Name</label>
              <input
                type="text"
                className="adm-input"
                value={form.restaurantName}
                onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Tagline</label>
              <input
                type="text"
                className="adm-input"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
          </div>

          <div className="adm-grid-3">
            <div className="adm-field">
              <label className="adm-label">Primary Phone</label>
              <input
                type="text"
                className="adm-input"
                value={form.phonePrimary}
                onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Secondary Phone</label>
              <input
                type="text"
                className="adm-input"
                value={form.phoneSecondary}
                onChange={(e) => setForm({ ...form, phoneSecondary: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Email Address</label>
              <input
                type="email"
                className="adm-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="adm-field">
            <label className="adm-label">Street Address</label>
            <input
              type="text"
              className="adm-input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="adm-grid-3">
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Mon – Fri Hours</label>
              <input
                type="text"
                className="adm-input"
                value={form.weekdayHours}
                onChange={(e) => setForm({ ...form, weekdayHours: e.target.value })}
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Sat – Sun Hours</label>
              <input
                type="text"
                className="adm-input"
                value={form.weekendHours}
                onChange={(e) => setForm({ ...form, weekendHours: e.target.value })}
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Hours Note</label>
              <input
                type="text"
                className="adm-input"
                value={form.hoursNote}
                onChange={(e) => setForm({ ...form, hoursNote: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {tab === "links" && (
        <div className="adm-card" style={{ marginBottom: 0 }}>
          <div className="adm-grid-3">
            <div className="adm-field">
              <label className="adm-label">Online Order URL</label>
              <input
                type="url"
                className="adm-input"
                value={form.onlineOrderUrl}
                onChange={(e) => setForm({ ...form, onlineOrderUrl: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">WhatsApp Link</label>
              <input
                type="url"
                className="adm-input"
                value={form.whatsappUrl}
                onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Google Analytics ID (GA4)</label>
              <input
                type="text"
                className="adm-input"
                value={form.gaId}
                onChange={(e) => setForm({ ...form, gaId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
              />
            </div>
          </div>
          <div className="adm-grid-3">
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Instagram URL</label>
              <input
                type="url"
                className="adm-input"
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">Facebook URL</label>
              <input
                type="url"
                className="adm-input"
                value={form.facebookUrl}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label className="adm-label">TikTok URL</label>
              <input
                type="url"
                className="adm-input"
                value={form.tiktokUrl}
                onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
