"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/admin-auth";
import { validateEnquiry, type ContactState } from "@/lib/contact-validation";
import { rateLimit } from "@/lib/rate-limit";
import { sendEnquiryEmail, sendTrackingConfirmationEmail } from "@/lib/email";
import { newReference } from "@/lib/seller-validation";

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

  // 5. Store first — the admin inbox is the delivery channel. Email is a best-effort notification.
  // Signed-in senders are linked so the inquiry shows under "My inquiries".
  const reference = newReference();
  const session = await getSession();
  try {
    await db.contactInquiry.create({
      data: {
        reference,
        name: result.data.name,
        organisation: result.data.organisation || null,
        email: result.data.email,
        category: result.data.category,
        subject: result.data.subject,
        message: result.data.message,
        projectSlug: result.data.project || null,
        userId: session?.user.id ?? null,
      },
    });
  } catch {
    return {
      status: "error",
      message: "Your enquiry could not be recorded because of a server problem. Please try again shortly.",
      values: { ...result.data },
    };
  }

  const sent = await sendEnquiryEmail(result.data);
  if (sent === "failed") {
    console.warn("contact: enquiry stored but notification email failed", { email: result.data.email });
  }
  const confirmation = await sendTrackingConfirmationEmail({
    to: result.data.email,
    name: result.data.name,
    reference,
    received: `your enquiry "${result.data.subject}"`,
    trackPath: "/track",
  });
  if (confirmation === "failed") {
    console.warn("contact: enquiry stored but confirmation email failed"); // no personal data logged
  }

  redirect(`/thank-you?ref=${reference}`);
}
