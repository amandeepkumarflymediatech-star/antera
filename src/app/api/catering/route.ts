import { handleInquirySubmission } from "@/lib/formHandler";

export async function POST(request: Request) {
  return handleInquirySubmission(request, {
    formType: "catering",
    requiredFields: ["name", "phone"],
    successMessage: "Catering inquiry received! Our catering team will contact you within 24 hours.",
  });
}
