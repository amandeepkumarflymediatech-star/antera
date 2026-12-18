import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getGlobalScripts } from "@/lib/adminStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { GlobalScriptsClient } from "@/components/admin/GlobalScriptsClient";

export const dynamic = "force-dynamic";

export default async function AdminScriptsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const scripts = await getGlobalScripts();

  return (
    <AdminShell title="Global Header & Footer Scripts" adminEmail={session.email}>
      <GlobalScriptsClient
        initialHeader={scripts.global_header_scripts}
        initialFooter={scripts.global_footer_scripts}
      />
    </AdminShell>
  );
}
