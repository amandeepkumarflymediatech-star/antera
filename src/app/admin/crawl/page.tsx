import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  buildDynamicLlmsTxt,
  buildDynamicRobotsTxt,
  buildDynamicSitemap,
  generateDefaultLlmsTxt,
  generateDefaultRobotsTxt,
  getCrawlConfig,
} from "@/lib/crawlStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { CrawlManagerClient } from "@/components/admin/CrawlManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCrawlPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const config = await getCrawlConfig();
  const [robotsPreview, llmsPreview, sitemapEntries, defaultLlms] = await Promise.all([
    buildDynamicRobotsTxt(),
    buildDynamicLlmsTxt(),
    buildDynamicSitemap(),
    generateDefaultLlmsTxt(config),
  ]);

  return (
    <AdminShell title="Sitemap, Robots & LLMs" adminEmail={session.email}>
      <CrawlManagerClient
        initialConfig={config}
        initialDefaults={{
          robots: generateDefaultRobotsTxt(config.baseUrl),
          llms: defaultLlms,
        }}
        initialPreview={{
          robots: robotsPreview,
          llms: llmsPreview,
          sitemapCount: sitemapEntries.length,
          sitemapSampleUrls: sitemapEntries.map((u) => ({
            url: u.url,
            priority: u.priority ?? 0.5,
            changeFrequency: u.changeFrequency ?? "weekly",
          })),
        }}
      />
    </AdminShell>
  );
}
