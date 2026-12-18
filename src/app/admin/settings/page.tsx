import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getBusinessSettings } from "@/lib/adminDynamicStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsManagerClient } from "@/components/admin/SettingsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const settings = await getBusinessSettings();

  return (
    <AdminShell title="Site Settings" adminEmail={session.email}>
      <SettingsManagerClient initialSettings={settings} />
    </AdminShell>
  );
}
