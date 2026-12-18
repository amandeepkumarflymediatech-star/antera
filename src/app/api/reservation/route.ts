import { handleInquirySubmission } from "@/lib/formHandler";

export async function POST(request: Request) {
  return handleInquirySubmission(request, {
    formType: "reservation",
    requiredFields: ["name", "phone", "date", "time", "guests"],
    successMessage: "Reservation request received! Our team will confirm your table shortly.",
  });
}
