import { handleInquirySubmission } from "@/lib/formHandler";

export async function POST(request: Request) {
  return handleInquirySubmission(request, {
    formType: "contact",
    requiredFields: ["name", "message"],
    successMessage: "Thank you! Your message has been sent to Antera Riverstone.",
  });
}
