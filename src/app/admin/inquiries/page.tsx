import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/adminStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { InquiriesClient } from "@/components/admin/InquiriesClient";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const data = await getAdminDashboardData();

  return (
    <AdminShell title="Bookings & Inquiries" adminEmail={session.email}>
      <InquiriesClient
        mysqlConnected={data.mysqlConnected}
        initialInquiries={data.inquiries}
      />
    </AdminShell>
  );
}
