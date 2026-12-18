import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAllBlogsAdmin } from "@/lib/adminStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { BlogListClient } from "@/components/admin/BlogListClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const blogs = await getAllBlogsAdmin();

  return (
    <AdminShell title="Manage Blogs" adminEmail={session.email}>
      <BlogListClient initialBlogs={blogs} />
    </AdminShell>
  );
}
