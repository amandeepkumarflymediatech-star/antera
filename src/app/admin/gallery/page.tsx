import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getGalleryAdmin } from "@/lib/adminDynamicStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryManagerClient } from "@/components/admin/GalleryManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const items = await getGalleryAdmin();

  return (
    <AdminShell title="Photo Gallery" adminEmail={session.email}>
      <GalleryManagerClient initialItems={items} />
    </AdminShell>
  );
}
