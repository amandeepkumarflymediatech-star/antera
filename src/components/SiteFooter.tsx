"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SITE } from "@/data/site";
import type { BusinessSettings } from "@/lib/adminDynamicStore";
import { useToast } from "./ToastProvider";

const toTelHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export function SiteFooter({ settings }: { settings?: BusinessSettings }) {
  const restaurantName = settings?.restaurantName || SITE.name;
  const tagline = settings?.tagline || SITE.tagline;
  const address = settings?.address || SITE.address.formatted;
  const phones = [
    settings?.phonePrimary || SITE.phones[0].display,
    settings?.phoneSecondary || SITE.phones[1].display,
  ].filter(Boolean);
  const contactEmail = settings?.email || SITE.email;
  const weekdayHours = settings?.weekdayHours || SITE.hours[0].time;
  const weekendHours = settings?.weekendHours || SITE.hours[1].time;
  const hoursNote = settings?.hoursNote || SITE.hoursNote;
  const instagramUrl = settings?.instagramUrl || SITE.socials.instagram;
  const facebookUrl = settings?.facebookUrl || SITE.socials.facebook;
  const tiktokUrl = settings?.tiktokUrl || SITE.socials.tiktok;
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch("/api/subscribe", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      showToast(data.message || "Subscribed!", data.success ? "success" : "error");
      if (data.success) setEmail("");
    } catch {
      showToast("Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer>
      <div style={{ background: "var(--bg)", lineHeight: 0 }}>
        <svg viewBox="0 0 1440 40" preserveAspectRatio="none" style={{ width: "100%", height: 40, display: "block" }}>
          <path d="M0 20 Q360 0 720 20 Q1080 40 1440 20 L1440 40 L0 40 Z" fill="#1A0A12" />
        </svg>
      </div>

      <div className="footer-floats">
        <div className="footer-float" style={{ top: "10%", left: "5%" }}>
          <img src="/assets/svg/handi.png" alt="" width={120} style={{ transform: "rotate(-15deg)" }} />
        </div>
        <div className="footer-float" style={{ top: "20%", right: "8%" }}>
          <img src="/assets/svg/mandala.png" alt="" width={200} style={{ transform: "rotate(30deg)" }} />
        </div>
        <div className="footer-float" style={{ bottom: "15%", left: "35%" }}>
          <img src="/assets/svg/saffron.png" alt="" width={80} style={{ transform: "rotate(45deg)" }} />
        </div>
      </div>

      <div className="footer-body">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo-wrap">
                <img src={SITE.logo} alt="Antera" />
              </div>
              <p className="footer-tagline">
                {tagline}. Authentic Indian restaurant in Sydney, bringing the richness of regional India to
                Riverstone.
              </p>
              <div className="footer-social">
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" title="Instagram Riverstone">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a href={facebookUrl} target="_blank" rel="noopener noreferrer" title="Facebook">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
                  </svg>
                </a>
                <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" title="TikTok">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.04a8.17 8.17 0 004.78 1.54V7.14a4.85 4.85 0 01-1.01-.45z" />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <div className="footer-col-title">Riverstone</div>
              <p className="footer-branch-name">{restaurantName}</p>
              <div className="footer-detail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{address}</span>
              </div>
              {phones.map((phone) => (
                <div className="footer-detail" key={phone}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.09 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.2 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 14.92z" />
                  </svg>
                  <a href={toTelHref(phone)} style={{ color: "rgba(255,255,255,0.6)" }}>
                    {phone}
                  </a>
                </div>
              ))}
              <div className="footer-detail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <a href={`mailto:${contactEmail}`} style={{ color: "rgba(255,255,255,0.6)" }}>
                  {contactEmail}
                </a>
              </div>
              <div className="footer-detail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Mon – Fri: {weekdayHours}</span>
              </div>
            </div>

            <div>
              <div className="footer-col-title">Opening Hours</div>
              <div className="footer-hours-list">
                <div className="footer-hours-row">
                  <span>Mon – Fri</span>
                  <span>{weekdayHours}</span>
                </div>
                <div className="footer-hours-row">
                  <span>Sat – Sun</span>
                  <span>{weekendHours}</span>
                </div>
              </div>
              <p className="footer-hours-note">{hoursNote}</p>
            </div>

            <div>
              <div className="footer-col-title">Quick Links</div>
              <div className="footer-links">
                <Link href="/">Home</Link>
                <Link href="/menu">Full Menu</Link>
                <Link href="/about">Our Story</Link>
                <Link href="/gallery">Gallery</Link>
                <Link href="/blog">Blogs</Link>
                <Link href="/catering">Catering &amp; Events</Link>
                <Link href="/function-centre">Function Centre</Link>
                <Link href="/franchise">Franchise</Link>
                <Link href="/reservation">Reserve a Table</Link>
                <Link href="/contact">Contact Us</Link>
              </div>

              <div className="footer-newsletter">
                <p>Subscribe for special offers &amp; events:</p>
                <form className="newsletter-form" onSubmit={handleSubscribe}>
                  <div
                    style={{
                      display: "none",
                      visibility: "hidden",
                      position: "absolute",
                      left: "-9999px",
                    }}
                    aria-hidden="true"
                  >
                    <input type="text" name="website_url_hp" tabIndex={-1} autoComplete="off" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    placeholder="Your email address"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button type="submit" disabled={submitting}>
                    {submitting ? "..." : "Join"}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-copy">© 2026 Antera. All Rights Reserved. Made with ❤️ in Sydney.</p>
            <div className="footer-legal">
              <Link href="/contact">Privacy Policy</Link>
              <Link href="/contact">Terms &amp; Conditions</Link>
            </div>
            <p
              style={{
                margin: 0,
                padding: "12px 0",
                textAlign: "center",
                fontSize: 14,
                lineHeight: 1.6,
                color: "#cccccc",
              }}
            >
              Website Designed &amp; Developed by{" "}
              <a
                href="https://flymediatech.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#ffffff", textDecoration: "none", fontWeight: 600 }}
              >
                Flymedia Technology
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
