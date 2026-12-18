import { redirect } from "next/navigation";
import siteSeoJson from "@content/site-seo.json";
import { getAdminSession } from "@/lib/auth";
import { getAllBlogsAdmin, getAllPageSeo } from "@/lib/adminStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { SeoManagerClient } from "@/components/admin/SeoManagerClient";

export const dynamic = "force-dynamic";

const CORE_ROUTES = new Set([
  "/", "/menu", "/about", "/gallery", "/catering",
  "/function-centre", "/franchise", "/contact", "/reservation", "/blog/",
]);

export default async function AdminSeoPage({
  searchParams,
}: {
  searchParams: Promise<{ route?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const params = await searchParams;
  const [savedPages, blogs] = await Promise.all([getAllPageSeo(), getAllBlogsAdmin()]);

  const corePresets = (siteSeoJson.pages || [])
    .filter((p) => p.status === 200 && CORE_ROUTES.has(p.route))
    .map((p) => {
      const og = (p.openGraph || {}) as Record<string, string>;
      return {
        route_path: p.route === "/blog/" ? "/blog" : p.route,
        title: p.title || "",
        description: p.description || "",
        og_title: og["og:title"] || "",
        og_description: og["og:description"] || "",
        og_image: og["og:image"] || "",
        robots: p.robots || "index, follow",
        canonical: p.canonical || "",
      };
    });

  const blogPresets = blogs.map((b) => {
    const og = (b.seo?.openGraph || {}) as Record<string, string>;
    return {
      route_path: `/blog/${b.slug}`,
      title: b.seo?.title || b.title,
      description: b.seo?.description || b.lead || b.excerpt || "",
      og_title: og["og:title"] || b.title,
      og_description: og["og:description"] || b.lead || "",
      og_image: og["og:image"] || b.localFeaturedImage || "",
      robots: (b.seo as Record<string, string> | undefined)?.robots || "index, follow",
      canonical: `https://antera.com.au/blog/${b.slug}`,
    };
  });

  return (
    <AdminShell title="Dynamic Page SEO" adminEmail={session.email}>
      <SeoManagerClient
        initialPages={savedPages}
        presets={[...corePresets, ...blogPresets]}
        initialRoute={params.route}
      />
    </AdminShell>
  );
}
