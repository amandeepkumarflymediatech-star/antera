import nodemailer from "nodemailer";
import { SITE } from "@/data/site";

const INTERNAL_FIELDS = new Set([
  "cf-turnstile-response",
  "website_url_hp",
  "csrf_token",
  "form_start_time",
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatFieldLabel(key: string): string {
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function isValidEmail(email?: string): boolean {
  return Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

function buildSubject(formType: string, data: Record<string, string>): string {
  const name = data.name || "Guest";
  switch (formType) {
    case "reservation":
      return `New Table Reservation — ${name} (${data.date || "TBD"} at ${data.time || "TBD"}, ${data.guests || "?"} guests)`;
    case "contact":
      return `New Contact Message — ${name}`;
    case "catering":
      return `New Catering Inquiry — ${name}`;
    case "function-centre":
      return `New Function Centre Enquiry — ${name}`;
    case "franchise":
      return `New Franchise Application — ${name}`;
    case "newsletter":
      return `New Newsletter Subscriber — ${data.email || ""}`;
    default:
      return `New Website Inquiry (${formType}) — ${name}`;
  }
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = parseInt(process.env.SMTP_PORT || "587", 10);

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendInquiryEmail(
  formType: string,
  payload: Record<string, string>
): Promise<{ sent: boolean; reason?: string }> {
  const cleanEntries = Object.entries(payload).filter(
    ([key, val]) => !INTERNAL_FIELDS.has(key) && val !== ""
  );
  const cleanData = Object.fromEntries(cleanEntries);

  const transporter = getTransporter();
  if (!transporter) {
    console.warn(
      `[mailer] SMTP_HOST/SMTP_USER/SMTP_PASS not set in environment; skipping email send for "${formType}".`
    );
    return { sent: false, reason: "smtp_not_configured" };
  }

  const from = process.env.MAIL_FROM || `Antera Riverstone <${process.env.SMTP_USER}>`;
  const to = process.env.MAIL_TO || SITE.email;
  const subject = buildSubject(formType, cleanData);

  const rowsHtml = cleanEntries
    .map(
      ([k, v]) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:700;color:#1A0A12;width:180px;vertical-align:top;">
          ${escapeHtml(formatFieldLabel(k))}
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#333;white-space:pre-line;">
          ${escapeHtml(v)}
        </td>
      </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e5dccb;border-radius:10px;overflow:hidden;">
      <div style="background:#1A0A12;padding:20px 24px;border-bottom:3px solid #C8A646;">
        <h2 style="margin:0;color:#C8A646;font-size:20px;">${escapeHtml(SITE.name)}</h2>
        <p style="margin:4px 0 0;color:#ddd;font-size:13px;">${escapeHtml(subject)}</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          ${rowsHtml}
        </table>
      </div>
      <div style="background:#f7f2ea;padding:12px 24px;font-size:12px;color:#666;">
        Submitted via ${escapeHtml(SITE.url)} (${escapeHtml(formType)})
      </div>
    </div>
  `;

  const text = cleanEntries.map(([k, v]) => `${formatFieldLabel(k)}: ${v}`).join("\n");

  const guestEmail = isValidEmail(cleanData.email) ? cleanData.email : undefined;

  await transporter.sendMail({
    from,
    to,
    replyTo: guestEmail,
    subject,
    text,
    html,
  });

  // Send confirmation email to guest for bookings and inquiries
  if (
    guestEmail &&
    process.env.SMTP_SEND_CONFIRMATION !== "false" &&
    formType !== "newsletter"
  ) {
    const guestName = escapeHtml(cleanData.name || "Guest");
    const isBooking = formType === "reservation";
    const confirmSubject = isBooking
      ? `Table Reservation Request Received — ${SITE.name}`
      : `We Received Your Enquiry — ${SITE.name}`;

    const confirmHtml = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5dccb;border-radius:10px;overflow:hidden;">
        <div style="background:#1A0A12;padding:20px 24px;border-bottom:3px solid #C8A646;">
          <h2 style="margin:0;color:#C8A646;font-size:20px;">${escapeHtml(SITE.name)}</h2>
        </div>
        <div style="padding:24px;background:#ffffff;color:#333;font-size:14px;line-height:1.7;">
          <p>Dear ${guestName},</p>
          <p>
            ${
              isBooking
                ? `Thank you for requesting a table at <strong>${escapeHtml(SITE.name)}</strong> for <strong>${escapeHtml(cleanData.date || "")}</strong> at <strong>${escapeHtml(cleanData.time || "")}</strong> (${escapeHtml(cleanData.guests || "")} guests). Our team will confirm your reservation shortly.`
                : `Thank you for contacting <strong>${escapeHtml(SITE.name)}</strong>. We have received your message and our team will get back to you soon.`
            }
          </p>
          <p style="margin-top:20px;">
            <strong>Location:</strong> ${escapeHtml(SITE.address.formatted)}<br/>
            <strong>Phone:</strong> ${escapeHtml(SITE.phones[0].display)} / ${escapeHtml(SITE.phones[1].display)}
          </p>
          <p style="color:#666;font-size:12px;margin-top:24px;">Warm regards,<br/>${escapeHtml(SITE.name)}</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from,
      to: guestEmail,
      subject: confirmSubject,
      text: `Dear ${cleanData.name || "Guest"}, thank you for contacting ${SITE.name}. We have received your ${formType} submission and will be in touch shortly. Phone: ${SITE.phones[0].display}`,
      html: confirmHtml,
    });
  }

  return { sent: true };
}
