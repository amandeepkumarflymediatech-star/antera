import { NextResponse } from "next/server";
import { sendInquiryEmail } from "./mailer";
import { saveInquiryToDb } from "./queries";

interface HandleFormOptions {
  requiredFields: string[];
  formType: string;
  successMessage: string;
}

export async function handleInquirySubmission(
  request: Request,
  { requiredFields, formType, successMessage }: HandleFormOptions
) {
  try {
    const contentType = request.headers.get("content-type") || "";
    const payload: Record<string, string> = {};

    if (contentType.includes("application/json")) {
      const json = (await request.json()) as Record<string, unknown>;
      for (const [k, v] of Object.entries(json)) {
        payload[k] = String(v ?? "").trim();
      }
    } else {
      const formData = await request.formData();
      for (const [k, v] of formData.entries()) {
        if (typeof v === "string") payload[k] = v.trim();
      }
    }

    // Honeypot check
    if (payload.website_url_hp) {
      return NextResponse.json({ success: true, message: successMessage });
    }

    // Required fields check
    for (const field of requiredFields) {
      if (!payload[field]) {
        return NextResponse.json(
          { success: false, message: `Please fill in the required field: ${field}.` },
          { status: 400 }
        );
      }
    }

    // Cloudflare Turnstile server-side verification when TURNSTILE_SECRET_KEY is configured
    const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
    const token = payload["cf-turnstile-response"];
    if (secret) {
      if (!token) {
        return NextResponse.json(
          { success: false, message: "Please complete the CAPTCHA verification check." },
          { status: 400 }
        );
      }
      const remoteIp =
        request.headers.get("cf-connecting-ip") ||
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "";
      const params = new URLSearchParams({ secret, response: token });
      if (remoteIp) params.set("remoteip", remoteIp);

      const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
      });
      const verifyData = (await verifyRes.json()) as {
        success?: boolean;
        "error-codes"?: string[];
      };
      if (!verifyRes.ok || !verifyData.success) {
        console.warn(`[${formType}] Turnstile verification failed:`, verifyData["error-codes"] || []);
        return NextResponse.json(
          { success: false, message: "CAPTCHA verification failed. Please refresh and try again." },
          { status: 400 }
        );
      }
    }

    const dbResult = await saveInquiryToDb(formType, payload);
    const mailResult = await sendInquiryEmail(formType, payload);

    return NextResponse.json({
      success: true,
      savedToDb: dbResult.saved,
      id: dbResult.insertId ?? null,
      emailSent: mailResult.sent,
      message: successMessage,
    });
  } catch (err) {
    console.error(`[${formType}] Error:`, err);
    return NextResponse.json(
      { success: false, message: "Unable to process your request right now. Please call +61 481 552 666." },
      { status: 500 }
    );
  }
}
