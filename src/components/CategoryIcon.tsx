import React from "react";

interface CategoryIconProps {
  slug: string;
}

export function CategoryIcon({ slug }: CategoryIconProps) {
  switch (slug) {
    case "veg-starters":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M12 21V9" />
          <path d="M12 14c-4-1-6-3.5-6-7 3.5 0 6 2 6 5" />
          <path d="M12 12c1-3 3.5-5 7-5 0 3.5-2 6-7 7" />
        </svg>
      );
    case "non-veg-starters":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M6 15c-2-2-2-5 0-7 2-2 5-2 7 0l5 5c1 1 1 3 0 4-1 1-3 1-4 0l-5-5" />
          <path d="M5 17l-2 2M8 20l-2 1" />
        </svg>
      );
    case "kababs-tikkas":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M5 19L19 5" />
          <path d="M7 16l3 3M10 13l3 3M13 10l3 3M16 7l3 3" />
          <path d="M4 20l-2 2" />
        </svg>
      );
    case "soups":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 12h16a6 6 0 0 1-12 0" />
          <path d="M3 12h18M6 17h12" />
          <path d="M8 7c-1-2 1-2 0-4M12 7c-1-2 1-2 0-4M16 7c-1-2 1-2 0-4" />
        </svg>
      );
    case "indo-chinese-mains-veg":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 10h16M6 10l1 9h10l1-9M8 6c2-2 6-2 8 0M10 3v3M14 3v3" />
        </svg>
      );
    case "indo-chinese-mains-non-veg":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 10h16M6 10l1 9h10l1-9M8 6c2-2 6-2 8 0M10 3v3M14 3v3" />
          <path d="M18 15c2-1 3-1 4 0" />
        </svg>
      );
    case "dosa-lunch-only":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <ellipse cx="12" cy="14" rx="9" ry="5" />
          <path d="M5 14c1-5 4-8 7-8s6 3 7 8" />
        </svg>
      );
    case "kids-menu":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M7 9V5M17 9V5M5 9h14v10H5z" />
          <path d="M8 13h.01M16 13h.01M9 16c2 1 4 1 6 0" />
        </svg>
      );
    case "veg-curries":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 12h16a6 6 0 0 1-12 0" />
          <path d="M3 12h18M7 18h10" />
          <path d="M12 8c-1-3 1-4 3-5 1 3 0 5-3 6" />
        </svg>
      );
    case "non-veg-curries":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 12h16a6 6 0 0 1-12 0" />
          <path d="M3 12h18M7 18h10" />
          <path d="M17 7c2-1 3-1 4 0" />
        </svg>
      );
    case "weekday-lunch-thali":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <circle cx="12" cy="13" r="8" />
          <circle cx="9" cy="11" r="1" />
          <circle cx="15" cy="11" r="1" />
          <path d="M9 16h6" />
        </svg>
      );
    case "antera-signature-combos":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" />
        </svg>
      );
    case "biryanis-non-veg":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 12h16a6 6 0 0 1-12 0" />
          <path d="M3 12h18M7 18h10M9 8c-1-2 1-2 0-4M13 8c-1-2 1-2 0-4" />
        </svg>
      );
    case "biryanis-veg":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 12h16a6 6 0 0 1-12 0" />
          <path d="M3 12h18M7 18h10M12 8c-3-3-5 1-2 3 2 1 3-1 2-3z" />
        </svg>
      );
    case "breads":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 15c0-4 3-7 8-7s8 3 8 7v3H4z" />
          <path d="M8 13h.01M12 11h.01M16 13h.01" />
        </svg>
      );
    case "rice":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 12h16a6 6 0 0 1-12 0" />
          <path d="M3 12h18M7 18h10M9 8c1-2 1-3 0-5M13 8c1-2 1-3 0-5" />
        </svg>
      );
    case "antera-grand-feast":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M5 9h14l-1 10H6zM8 9V6h8v3M12 3v3M9 13h6M10 16h4" />
        </svg>
      );
    case "desserts":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 15h16M6 15l1 5h10l1-5M8 12c0-3 2-5 4-5s4 2 4 5M10 5c1-2 3-2 4 0" />
        </svg>
      );
    case "beverages":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M6 5h12l-1 15H7zM8 9h8M10 3h4" />
        </svg>
      );
    case "mocktails":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M5 5h14l-5 7v7M10 19h6M8 5l4 7" />
        </svg>
      );
    case "cocktails":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M4 5h16l-6 7v7M10 19h8M8 5l4 7" />
        </svg>
      );
    case "beers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M6 6h11v13H6zM17 9h2a2 2 0 0 1 0 4h-2M9 3v3M12 3v3" />
        </svg>
      );
    case "spirits":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M9 3h6M10 3v5l-3 4v8h10v-8l-3-4V3M7 15h10" />
        </svg>
      );
    case "wines":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <path d="M8 3h8M9 3l1 7h4l1-7M12 10v10M8 20h8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#C8A646" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}
