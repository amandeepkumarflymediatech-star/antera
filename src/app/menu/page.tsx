import React, { Suspense } from "react";
import { getMenuCategories } from "@/lib/queries";
import { buildDynamicMetadata } from "@/lib/seo";
import { MenuClient } from "@/components/MenuClient";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Indian Menu Riverstone | Curries, Biryani & Grills | Antera",
    description:
      "Browse Antera's menu of starters, flame grills, curries, biryanis, dosa, Indo-Chinese favourites, desserts, signature combos and weekend feasts.",
    path: "/menu",
    ogTitle: "Explore Antera's Full Indian Menu",
    ogDescription:
      "From spicy starters and flame grills to biryanis, curries, dosas, desserts and grand feasts, discover what is cooking at Antera.",
  });
}

export default async function MenuPage() {
  const categories = await getMenuCategories();
  return (
    <>
      <Suspense fallback={<div className="menu-page" style={{ minHeight: "60vh" }} />}>
        <MenuClient categories={categories} />
      </Suspense>
      <PageFaqSection pageKey="menu" variant="about" />
    </>
  );
}
