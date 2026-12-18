import { getGalleryItems } from "@/lib/queries";
import { buildDynamicMetadata } from "@/lib/seo";
import { GalleryClient } from "@/components/GalleryClient";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Indian Food Gallery Riverstone | Antera Restaurant",
    description:
      "View Antera's colourful dishes, biryanis, grills, desserts, grand platters, stylish interiors and memorable celebration moments in Riverstone.",
    path: "/gallery",
    ogTitle: "A Visual Feast at Antera",
    ogDescription:
      "See colourful dishes, grand platters, restaurant ambience and celebration moments captured at Antera Riverstone.",
  });
}

export default async function GalleryPage() {
  const items = await getGalleryItems();
  return (
    <>
      <GalleryClient items={items} />
      <PageFaqSection pageKey="gallery" variant="about" />
    </>
  );
}
