import { handleInquirySubmission } from "@/lib/formHandler";

export async function POST(request: Request) {
  return handleInquirySubmission(request, {
    formType: "newsletter",
    requiredFields: ["email"],
    successMessage: "Thank you for subscribing to Antera updates!",
  });
}
