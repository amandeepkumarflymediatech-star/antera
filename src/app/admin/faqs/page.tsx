import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAllFaqsAdmin, getAllFaqSections } from "@/lib/faqStore";
import { AdminShell } from "@/components/admin/AdminShell";
import { FaqManagerClient } from "@/components/admin/FaqManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [faqs, sections] = await Promise.all([getAllFaqsAdmin(), getAllFaqSections()]);

  return (
    <AdminShell title="Dynamic Page FAQs" adminEmail={session.email}>
      <FaqManagerClient initialFaqs={faqs} initialSections={sections} />
    </AdminShell>
  );
}
