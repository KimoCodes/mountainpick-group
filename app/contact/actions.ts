"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { validateEnquiry, type ContactState } from "@/lib/contact-validation";
import { rateLimit } from "@/lib/rate-limit";
import { sendEnquiryEmail } from "@/lib/email";

const MIN_FILL_MS = 3_000;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

export async function submitEnquiry(_prev: ContactState, form: FormData): Promise<ContactState> {
  // 1. Honeypot: real visitors never see or fill this field. Bots get a silent, unsent "success".
  if (typeof form.get("website") === "string" && (form.get("website") as string).trim() !== "") {
    redirect("/thank-you");
  }

  // 2. Timing check.
  const startedAt = Number(form.get("startedAt"));
  const elapsed = Date.now() - startedAt;
  if (!Number.isFinite(startedAt) || startedAt <= 0) {
    return { status: "error", message: "The form could not be verified. Please enable JavaScript, reload the page and try again." };
  }
  if (elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS) {
    return { status: "error", message: "Please review your enquiry and submit the form again." };
  }

  // 3. Rate limiting (per client and overall).
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const perClient = rateLimit(`ip:${ip}`, 5, 15 * 60 * 1000);
  const overall = rateLimit("global", 60, 60 * 60 * 1000);
  if (!perClient.ok || !overall.ok) {
    const mins = Math.max(1, Math.ceil(Math.max(perClient.retryAfterSec, overall.retryAfterSec) / 60));
    return { status: "error", message: `Too many enquiries have been sent. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  // 4. Server-side validation and sanitisation.
  const result = validateEnquiry(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  // 5. Delivery. Never report success unless the provider accepted the message.
  const sent = await sendEnquiryEmail(result.data);
  if (sent === "not_configured") {
    return {
      status: "unavailable",
      message: "Online enquiries cannot be delivered right now. Your message has not been sent. Please try again later.",
      values: { ...result.data },
    };
  }
  if (sent === "failed") {
    return {
      status: "error",
      message: "Your enquiry could not be sent because of a delivery problem. Nothing was received. Please try again shortly.",
      values: { ...result.data },
    };
  }

  redirect("/thank-you");
}
