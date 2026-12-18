export interface FaqPageOption {
  key: string;
  label: string;
  route: string;
  defaultSubtitle: string;
  defaultTitle: string;
  defaultDescription: string;
}

export interface FaqSectionConfig {
  pageKey: string;
  enabled: boolean;
  subtitle: string;
  title: string;
  description: string;
}

export const FAQ_PAGE_OPTIONS: FaqPageOption[] = [
  {
    key: "home",
    label: "Home Page",
    route: "/",
    defaultSubtitle: "Got Questions?",
    defaultTitle: "Frequently Asked Questions",
    defaultDescription: "",
  },
  {
    key: "about",
    label: "Our Story",
    route: "/about",
    defaultSubtitle: "Frequently Asked Questions",
    defaultTitle: "Questions About Antera Riverstone",
    defaultDescription: "",
  },
  {
    key: "catering",
    label: "Catering & Events",
    route: "/catering",
    defaultSubtitle: "Indian Catering in Riverstone",
    defaultTitle: "Frequently Asked Questions",
    defaultDescription:
      "Common questions about catering in Riverstone, packages, dietary preferences and booking.",
  },
  {
    key: "function-centre",
    label: "Function Centre",
    route: "/function-centre",
    defaultSubtitle: "Frequently Asked Questions",
    defaultTitle: "Questions About Our Function Centre",
    defaultDescription: "",
  },
  {
    key: "franchise",
    label: "Franchise",
    route: "/franchise",
    defaultSubtitle: "Questions & Answers",
    defaultTitle: "Frequently Asked Questions",
    defaultDescription:
      "Everything you need to know about opening an Antera Indian restaurant franchise.",
  },
  {
    key: "menu",
    label: "Full Menu",
    route: "/menu",
    defaultSubtitle: "Dining & Menu Info",
    defaultTitle: "Menu Frequently Asked Questions",
    defaultDescription: "",
  },
  {
    key: "contact",
    label: "Contact Us",
    route: "/contact",
    defaultSubtitle: "Visiting Antera",
    defaultTitle: "Frequently Asked Questions",
    defaultDescription: "",
  },
  {
    key: "reservation",
    label: "Reservation",
    route: "/reservation",
    defaultSubtitle: "Booking Info",
    defaultTitle: "Reservation Frequently Asked Questions",
    defaultDescription: "",
  },
  {
    key: "gallery",
    label: "Photo Gallery",
    route: "/gallery",
    defaultSubtitle: "Gallery & Events",
    defaultTitle: "Frequently Asked Questions",
    defaultDescription: "",
  },
  {
    key: "blog",
    label: "Blogs",
    route: "/blog",
    defaultSubtitle: "Culinary Guides",
    defaultTitle: "Frequently Asked Questions",
    defaultDescription: "",
  },
];

export function buildDefaultFaqSection(pageKey: string): FaqSectionConfig {
  const opt = FAQ_PAGE_OPTIONS.find((p) => p.key === pageKey);
  return {
    pageKey,
    enabled: true,
    subtitle: opt?.defaultSubtitle || "Got Questions?",
    title: opt?.defaultTitle || "Frequently Asked Questions",
    description: opt?.defaultDescription || "",
  };
}
