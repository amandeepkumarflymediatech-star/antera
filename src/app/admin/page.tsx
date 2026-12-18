import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminDashboardData, getAllBlogsAdmin, getAllPageSeo } from "@/lib/adminStore";
import { getMenuAdmin, getGalleryAdmin } from "@/lib/adminDynamicStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { DashboardClient } from "@/components/admin/DashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [data, menuCats, galleryItems, blogs, seoPages] = await Promise.all([
    getAdminDashboardData(),
    getMenuAdmin(),
    getGalleryAdmin(),
    getAllBlogsAdmin(),
    getAllPageSeo(),
  ]);

  const totalDishes = menuCats.reduce((acc, c) => acc + c.items.length, 0);

  return (
    <AdminShell title="Dashboard" adminEmail={session.email}>
      <DashboardClient
        mysqlConnected={data.mysqlConnected}
        counts={{
          ...data.counts,
          totalDishes,
          totalCategories: menuCats.length,
          totalGallery: galleryItems.length,
        }}
        hasHeaderScripts={data.hasHeaderScripts}
        hasFooterScripts={data.hasFooterScripts}
        blogs={blogs.map((b) => ({
          id: b.id,
          title: b.title,
          slug: b.slug,
          category: b.category,
          status: b.status,
        }))}
        categories={menuCats.map((c) => ({
          slug: c.slug,
          name: c.name,
          count: c.items.length,
        }))}
        seoPages={seoPages.map((s) => ({
          route_path: s.route_path,
          title: s.title,
          robots: s.robots,
        }))}
      />
    </AdminShell>
  );
}
