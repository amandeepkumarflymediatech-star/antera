"use client";

import React, { useMemo, useState } from "react";
import { useToast } from "@/components/ToastProvider";
import { AdminPagination, usePagination } from "./AdminPagination";

type InquiryRow = Record<string, unknown>;

interface InquiriesClientProps {
  mysqlConnected: boolean;
  initialInquiries: Record<string, InquiryRow[]>;
}

const TABS = [
  { key: "reservations", label: "Reservations" },
  { key: "contact_messages", label: "Contact" },
  { key: "catering_inquiries", label: "Catering" },
  { key: "function_centre_inquiries", label: "Function Centre" },
  { key: "franchise_applications", label: "Franchise" },
  { key: "newsletter_subscribers", label: "Newsletter" },
];

export function InquiriesClient({ mysqlConnected, initialInquiries }: InquiriesClientProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("reservations");
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const list = inquiries[activeTab] || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [activeTab, inquiries, search]);

  const pager = usePagination(rows, 5);

  const updateStatus = async (table: string, id: number, status: string) => {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ table, id, status }),
    });
    if (res.ok) {
      setInquiries((prev) => ({
        ...prev,
        [table]: (prev[table] || []).map((r) => (Number(r.id) === id ? { ...r, status } : r)),
      }));
      showToast("Status updated.", "success");
    } else {
      showToast("Failed to update status.", "error");
    }
  };

  return (
    <>
      <div className="adm-toolbar">
        <div>
          <h2>Bookings &amp; Inquiries</h2>
          <p>Manage incoming reservations, event quotes, messages, and subscribers.</p>
        </div>
        <input
          type="text"
          className="adm-input"
          placeholder="Search records..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            pager.resetPage();
          }}
          style={{ maxWidth: 280 }}
        />
      </div>

      {!mysqlConnected && (
        <div className="adm-status-banner">
          <div>
            <strong>MySQL Not Configured:</strong> Set <code>MYSQL_HOST</code> / <code>DATABASE_URL</code> in{" "}
            <code>.env.local</code> to store and manage live bookings and inquiries.
          </div>
        </div>
      )}

      <div className="adm-pills">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`adm-pill${activeTab === t.key ? " active" : ""}`}
            onClick={() => {
              setActiveTab(t.key);
              pager.resetPage();
            }}
          >
            {t.label} ({(inquiries[t.key] || []).length})
          </button>
        ))}
      </div>

      <div className="adm-card" style={{ padding: 0, overflow: "hidden", marginBottom: 0 }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Details</th>
                <th>Contact</th>
                <th>Message / Notes</th>
                {activeTab !== "newsletter_subscribers" && <th>Status</th>}
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {pager.pagedItems.map((r) => (
                <tr key={String(r.id)}>
                  <td data-label="ID">#{String(r.id)}</td>
                  <td data-label="Details">
                    <strong>{String(r.name || r.email || "—")}</strong>
                    {r.reservation_date ? (
                      <div style={{ fontSize: "0.8rem", color: "var(--adm-muted)" }}>
                        {String(r.reservation_date)} · {String(r.reservation_time)} · {String(r.guests)} guests
                      </div>
                    ) : null}
                    {r.event_date ? (
                      <div style={{ fontSize: "0.8rem", color: "var(--adm-muted)" }}>
                        {String(r.event_date)} {r.event_type ? `· ${String(r.event_type)}` : ""}{" "}
                        {r.guest_count ? `· ${String(r.guest_count)} guests` : ""}
                      </div>
                    ) : null}
                    {r.location ? (
                      <div style={{ fontSize: "0.8rem", color: "var(--adm-muted)" }}>
                        Location: {String(r.location)}
                      </div>
                    ) : null}
                  </td>
                  <td data-label="Contact" style={{ fontSize: "0.82rem" }}>
                    {r.phone ? <div>{String(r.phone)}</div> : null}
                    {r.email ? <div>{String(r.email)}</div> : null}
                  </td>
                  <td data-label="Notes" style={{ fontSize: "0.82rem" }}>
                    {String(r.message || r.requests || r.occasion || "—")}
                  </td>
                  {activeTab !== "newsletter_subscribers" && (
                    <td data-label="Status">
                      <select
                        className="adm-select"
                        style={{ padding: "4px 10px", fontSize: "0.8rem", minHeight: 34, width: "auto" }}
                        value={String(r.status || "new")}
                        onChange={(e) => updateStatus(activeTab, Number(r.id), e.target.value)}
                      >
                        <option value="new">new</option>
                        <option value="read">read</option>
                        <option value="replied">replied</option>
                        <option value="closed">closed</option>
                      </select>
                    </td>
                  )}
                  <td data-label="Created" style={{ fontSize: "0.78rem", color: "var(--adm-muted)" }}>
                    {r.created_at ? new Date(String(r.created_at)).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 28, color: "var(--adm-muted)" }}>
                    No records found in {activeTab}.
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
          label="records"
        />
      </div>
    </>
  );
}
