import { handleInquirySubmission } from "@/lib/formHandler";

export async function POST(request: Request) {
  return handleInquirySubmission(request, {
    formType: "function-centre",
    requiredFields: ["name", "phone", "guest_count", "event_date"],
    successMessage: "Function Centre enquiry received! We will respond within 24 hours.",
  });
}
