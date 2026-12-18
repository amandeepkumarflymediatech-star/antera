import { handleInquirySubmission } from "@/lib/formHandler";

export async function POST(request: Request) {
  return handleInquirySubmission(request, {
    formType: "franchise",
    requiredFields: ["name", "phone"],
    successMessage: "Franchise application received! Our franchise team will reach out within 48 hours.",
  });
}
