import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getBlogByIdOrSlugAdmin } from "@/lib/adminStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { BlogEditorClient } from "@/components/admin/BlogEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const blog = await getBlogByIdOrSlugAdmin(decodeURIComponent(id));
  if (!blog) notFound();

  return (
    <AdminShell title="Edit Blog" adminEmail={session.email}>
      <BlogEditorClient mode="edit" initialBlog={blog} />
    </AdminShell>
  );
}
