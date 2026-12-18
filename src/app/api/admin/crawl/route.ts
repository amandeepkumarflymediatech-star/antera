import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  buildDynamicLlmsTxt,
  buildDynamicRobotsTxt,
  buildDynamicSitemap,
  generateDefaultLlmsTxt,
  generateDefaultRobotsTxt,
  getCrawlConfig,
  saveCrawlConfig,
  type CrawlConfig,
} from "@/lib/crawlStore";

async function buildPayload() {
  const config = await getCrawlConfig();
  const [robotsPreview, llmsPreview, sitemapEntries, defaultRobots, defaultLlms] =
    await Promise.all([
      buildDynamicRobotsTxt(),
      buildDynamicLlmsTxt(),
      buildDynamicSitemap(),
      Promise.resolve(generateDefaultRobotsTxt(config.baseUrl)),
      generateDefaultLlmsTxt(config),
    ]);

  return {
    config,
    defaults: {
      robots: defaultRobots,
      llms: defaultLlms,
    },
    preview: {
      robots: robotsPreview,
      llms: llmsPreview,
      sitemapCount: sitemapEntries.length,
      sitemapSampleUrls: sitemapEntries.map((u) => ({
        url: u.url,
        priority: u.priority ?? 0.5,
        changeFrequency: u.changeFrequency ?? "weekly",
      })),
    },
  };
}

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json(await buildPayload());
}

export async function PUT(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<CrawlConfig>;
    await saveCrawlConfig(body);
    revalidatePath("/sitemap.xml");
    revalidatePath("/robots.txt");
    revalidatePath("/llms.txt");
    revalidatePath("/llms.text");
    return NextResponse.json({ success: true, ...(await buildPayload()) });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
