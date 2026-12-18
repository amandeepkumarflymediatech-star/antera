"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MENU_CATEGORIES, SITE } from "@/data/site";
import type { BusinessSettings } from "@/lib/adminDynamicStore";
import { CategoryIcon } from "./CategoryIcon";

const toTelHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

const EXPLORE_ITEMS = [
  {
    name: "Best Sellers",
    img: "/assets/images/dishes/nalli_biryani.jpg",
    href: "/menu?filter=best_seller",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    name: "Vegetarian",
    img: "/assets/images/dishes/paneer_masala.jpg",
    href: "/menu?filter=veg",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    name: "Spicy Picks",
    img: "/assets/images/dishes/guntur_chicken.jpg",
    href: "/menu?filter=spicy",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2">
        <path d="M12 2c0 6-8 10-8 16a8 8 0 0016 0c0-6-8-10-8-16z" />
      </svg>
    ),
  },
  {
    name: "Grand Feast (Sat & Sun)",
    img: "/assets/images/dishes/grand_feast.jpg",
    href: "/menu?category=antera-grand-feast",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    name: "Signature Combos",
    img: "/assets/images/dishes/mutton_biryani.jpg",
    href: "/menu?category=antera-signature-combos",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12l2 2 4-4" />
      </svg>
    ),
  },
];

export function SiteHeader({ settings }: { settings?: BusinessSettings }) {
  const phone1 = settings?.phonePrimary || SITE.phones[0].display;
  const phone2 = settings?.phoneSecondary || SITE.phones[1].display;
  const onlineOrderUrl = settings?.onlineOrderUrl || SITE.onlineOrderUrl;
  const instagramUrl = settings?.instagramUrl || SITE.socials.instagram;
  const facebookUrl = settings?.facebookUrl || SITE.socials.facebook;
  const tiktokUrl = settings?.tiktokUrl || SITE.socials.tiktok;
  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef<HTMLElement>(null);
  const menuTriggerRef = useRef<HTMLDivElement>(null);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileMenuSubOpen, setMobileMenuSubOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"story" | "events" | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [previewImg, setPreviewImg] = useState("/assets/images/dishes/chicken_biryani.jpg");
  const [previewName, setPreviewName] = useState("Our Menu");
  const [activeCatName, setActiveCatName] = useState("");

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const updateMegaMenuPosition = () => {
      const header = headerRef.current;
      if (!header) return;
      const headerRect = header.getBoundingClientRect();
      const headerBottom = Math.ceil(headerRect.bottom + 1);
      document.documentElement.style.setProperty("--mega-menu-top", `${headerBottom}px`);
      if (menuTriggerRef.current) {
        const triggerBottom = menuTriggerRef.current.getBoundingClientRect().bottom;
        const bridgeHeight = Math.max(14, Math.ceil(headerBottom - triggerBottom + 3));
        document.documentElement.style.setProperty("--mega-menu-bridge-height", `${bridgeHeight}px`);
      }
    };

    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      requestAnimationFrame(updateMegaMenuPosition);
    };

    updateMegaMenuPosition();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateMegaMenuPosition, { passive: true });
    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window && headerRef.current) {
      ro = new ResizeObserver(updateMegaMenuPosition);
      ro.observe(headerRef.current);
    }
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro?.disconnect();
    };
  }, []);

  const handleDropdownEnter = (key: "story" | "events") => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setOpenDropdown(key);
  };

  const handleDropdownLeave = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpenDropdown(null), 120);
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <>
      <header id="site-header" ref={headerRef} className={scrolled ? "scrolled" : ""}>
        <div className="header-top">
          <div className="container">
            <div className="header-contact">
              <a href={toTelHref(phone1)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.09 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.2 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 14.92z" />
                </svg>
                Riverstone: {phone1}
              </a>
              <a href={toTelHref(phone2)} style={{ marginLeft: 12 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.09 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.2 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 14.92z" />
                </svg>
                {phone2}
              </a>
            </div>
            <div className="header-social">
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" title="Instagram">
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
        </div>

        <div className="header-main">
          <div className="container">
            <div className="logo-wrap">
              <Link href="/">
                <img src={SITE.logo} alt="Antera — Celebrate Every Meal" />
              </Link>
            </div>

            <nav>
              <div className="nav-item">
                <Link href="/" className={`nav-link${isActive("/") ? " active" : ""}`}>
                  Home
                </Link>
              </div>

              <div className="nav-item menu-nav-item" ref={menuTriggerRef}>
                <Link href="/menu" className={`nav-link${isActive("/menu") ? " active" : ""}`}>
                  Menu
                  <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </Link>
                <div className="mega-menu" style={{ zIndex: 20, marginTop: 0 }}>
                  <div className="mega-col">
                    <div className="mega-col-title">Categories</div>
                    <div className="mega-categories-list">
                      {MENU_CATEGORIES.map((cat) => (
                        <div
                          key={cat.slug}
                          className={`mega-cat-item${activeCatName === cat.name ? " active" : ""}`}
                          onMouseEnter={() => {
                            setPreviewImg(cat.previewImg);
                            setPreviewName(cat.name);
                            setActiveCatName(cat.name);
                          }}
                          onClick={() => router.push(`/menu?category=${cat.slug}`)}
                        >
                          <CategoryIcon slug={cat.slug} />
                          <span>{cat.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mega-col">
                    <div className="mega-col-title">Explore</div>
                    {EXPLORE_ITEMS.map((item) => (
                      <div
                        key={item.name}
                        className={`mega-cat-item${activeCatName === item.name ? " active" : ""}`}
                        onMouseEnter={() => {
                          setPreviewImg(item.img);
                          setPreviewName(item.name);
                          setActiveCatName(item.name);
                        }}
                        onClick={() => router.push(item.href)}
                      >
                        {item.icon}
                        <span>{item.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mega-preview">
                    <img
                      src={previewImg}
                      alt={previewName}
                      id="mega-preview-img"
                      style={{ transition: "opacity 0.3s ease" }}
                    />
                    <div className="mega-preview-overlay">
                      <div className="mega-preview-name" id="mega-preview-name">
                        {previewName}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="nav-item nav-has-dropdown"
                onMouseEnter={() => handleDropdownEnter("story")}
                onMouseLeave={handleDropdownLeave}
              >
                <Link
                  href="/about"
                  className={`nav-link${isActive("/about") || isActive("/gallery") ? " active" : ""}`}
                >
                  Our Story
                  <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </Link>
                <div className={`nav-dropdown${openDropdown === "story" ? " is-open" : ""}`}>
                  <Link href="/about" className={`nav-dropdown-link${isActive("/about") ? " active" : ""}`}>
                    Our Story
                  </Link>
                  <Link href="/gallery" className={`nav-dropdown-link${isActive("/gallery") ? " active" : ""}`}>
                    Gallery
                  </Link>
                </div>
              </div>

              <div
                className="nav-item nav-has-dropdown"
                onMouseEnter={() => handleDropdownEnter("events")}
                onMouseLeave={handleDropdownLeave}
              >
                <Link
                  href="/catering"
                  className={`nav-link${isActive("/catering") || isActive("/function-centre") ? " active" : ""}`}
                >
                  Events
                  <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </Link>
                <div className={`nav-dropdown${openDropdown === "events" ? " is-open" : ""}`}>
                  <Link href="/catering" className={`nav-dropdown-link${isActive("/catering") ? " active" : ""}`}>
                    Catering &amp; Events
                  </Link>
                  <Link
                    href="/function-centre"
                    className={`nav-dropdown-link${isActive("/function-centre") ? " active" : ""}`}
                  >
                    Function Centre
                  </Link>
                </div>
              </div>

              <div className="nav-item">
                <Link href="/franchise" className={`nav-link${isActive("/franchise") ? " active" : ""}`}>
                  Franchise
                </Link>
              </div>
              <div className="nav-item">
                <Link href="/contact" className={`nav-link${isActive("/contact") ? " active" : ""}`}>
                  Contact
                </Link>
              </div>
              <div className="nav-item">
                <Link href="/reservation" className={`nav-link${isActive("/reservation") ? " active" : ""}`}>
                  Reserve Table
                </Link>
              </div>
            </nav>

            <div className="header-actions">
              <a
                href={onlineOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                ONLINE ORDER
              </a>
              <button
                type="button"
                className={`hamburger${mobileOpen ? " open" : ""}`}
                id="hamburger-btn"
                aria-label="Menu"
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                <span></span>
                <span></span>
                <span></span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        className={`mobile-menu${mobileOpen ? " open" : ""}`}
        id="mobile-menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) setMobileOpen(false);
        }}
      >
        <div style={{ padding: "20px 0 32px", textAlign: "center" }}>
          <img src={SITE.logo} alt="Antera" style={{ height: 60, margin: "0 auto 24px" }} />
        </div>
        <Link href="/" className="mobile-nav-link">
          Home
        </Link>
        <div>
          <button
            type="button"
            className="mobile-nav-link mobile-nav-toggle"
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer", display: "flex", justifyContent: "space-between" }}
            onClick={() => setMobileMenuSubOpen((prev) => !prev)}
          >
            <span style={{ color: "#ddd", fontFamily: "'Cinzel',serif", fontSize: "1rem", letterSpacing: "1px" }}>
              Menu
            </span>
            <svg
              className="mobile-chevron"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#C8A646"
              strokeWidth="2"
              style={{
                transition: "transform 0.3s",
                transform: mobileMenuSubOpen ? "rotate(180deg)" : "",
              }}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          <div className={`mobile-sub${mobileMenuSubOpen ? " open" : ""}`}>
            <Link href="/menu">All Menu Items</Link>
            {MENU_CATEGORIES.map((cat) => (
              <Link key={cat.slug} href={`/menu?category=${cat.slug}`}>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
        <Link href="/about" className="mobile-nav-link">
          Our Story
        </Link>
        <Link href="/gallery" className="mobile-nav-link">
          Gallery
        </Link>
        <Link href="/catering" className="mobile-nav-link">
          Catering &amp; Events
        </Link>
        <Link href="/function-centre" className="mobile-nav-link">
          Function Centre
        </Link>
        <Link href="/franchise" className="mobile-nav-link">
          Franchise
        </Link>
        <Link href="/contact" className="mobile-nav-link">
          Contact
        </Link>
        <Link href="/reservation" className="mobile-nav-link">
          📅 Reserve Table
        </Link>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 24 }}>
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </a>
          <a href={facebookUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
            </svg>
          </a>
        </div>
      </div>
    </>
  );
}
