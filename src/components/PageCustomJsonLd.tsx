import React from "react";
import { getPageSeoByRoute } from "@/lib/adminStore";

export async function PageCustomJsonLd({ routePath }: { routePath: string }) {
  const seo = await getPageSeoByRoute(routePath);
  if (!seo?.json_ld?.trim()) return null;

  try {
    const parsed = JSON.parse(seo.json_ld);
    return (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(parsed) }}
      />
    );
  } catch {
    return null;
  }
}
