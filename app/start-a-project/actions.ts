"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { validateServiceRequestForm, type ServiceRequestFormState } from "@/lib/service-request-validation";
import { rateLimit } from "@/lib/rate-limit";
import { sendTrackingConfirmationEmail } from "@/lib/email";
import { newReference } from "@/lib/seller-validation";
import { notifyStaffMembers } from "@/lib/service-requests";
import { notifyAdminEvent } from "@/lib/admin-notifications";

const MIN_FILL_MS = 3_000;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

/** Public project request from /start-a-project. Mirrors the anti-bot pattern of the contact form. */
export async function submitServiceRequest(_prev: ServiceRequestFormState, form: FormData): Promise<ServiceRequestFormState> {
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
    return { status: "error", message: "Please review your request and submit the form again." };
  }

  // 3. Rate limiting (per client and overall).
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const perClient = rateLimit(`start-project-ip:${ip}`, 5, 15 * 60 * 1000);
  const overall = rateLimit("start-project-global", 60, 60 * 60 * 1000);
  if (!perClient.ok || !overall.ok) {
    const mins = Math.max(1, Math.ceil(Math.max(perClient.retryAfterSec, overall.retryAfterSec) / 60));
    return { status: "error", message: `Too many requests have been sent. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  // 4. Server-side validation and sanitisation.
  const result = validateServiceRequestForm(form, "public");
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  // 5. Store first — the admin requests inbox is the delivery channel. Email is best-effort.
  const reference = newReference();
  try {
    const request = await db.serviceRequest.create({
      data: {
        reference,
        name: result.data.name,
        email: result.data.email,
        organisation: result.data.organisation || null,
        phone: result.data.phone || null,
        title: result.data.title,
        category: result.data.category,
        description: result.data.description,
        budget: result.data.budget || null,
        timeline: result.data.timeline || null,
        source: "public",
      },
      select: { id: true },
    });
    void notifyAdminEvent({
      type: "project_request",
      actor: `${result.data.name} <${result.data.email}>`,
      details: {
        Reference: reference,
        Title: result.data.title,
        Category: result.data.category,
        Source: "public",
        Budget: result.data.budget || "Not provided",
        Timeline: result.data.timeline || "Not provided",
      },
      href: `/admin/requests/${request.id}`,
      sourceId: request.id,
    });
  } catch {
    return {
      status: "error",
      message: "Your request could not be recorded because of a server problem. Please try again shortly.",
      values: { ...result.data },
    };
  }

  await notifyStaffMembers({
    type: "request",
    title: `New service request: ${result.data.title}`,
    body: `${result.data.name} submitted a ${result.data.category} request (${reference}).`,
    href: "/admin/requests",
  });

  void sendTrackingConfirmationEmail({
    to: result.data.email,
    name: result.data.name,
    reference,
    received: `your project request "${result.data.title}"`,
    trackPath: "/track",
  })
    .then((confirmation) => {
      if (confirmation === "failed") console.warn("start-a-project: confirmation email failed");
    })
    .catch(() => console.warn("start-a-project: confirmation email request failed"));

  redirect(`/thank-you?ref=${reference}`);
}
