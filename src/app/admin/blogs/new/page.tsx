import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { BlogEditorClient } from "@/components/admin/BlogEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminNewBlogPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  return (
    <AdminShell title="Add New Blog" adminEmail={session.email}>
      <BlogEditorClient mode="create" />
    </AdminShell>
  );
}
