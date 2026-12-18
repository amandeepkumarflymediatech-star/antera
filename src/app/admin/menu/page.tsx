import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getMenuAdmin } from "@/lib/adminDynamicStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { MenuManagerClient } from "@/components/admin/MenuManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const categories = await getMenuAdmin();

  return (
    <AdminShell title="Menu & Dishes" adminEmail={session.email}>
      <MenuManagerClient initialCategories={categories} />
    </AdminShell>
  );
}
