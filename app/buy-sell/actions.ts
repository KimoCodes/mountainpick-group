"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getSession } from "@/lib/admin-auth";
import { sendTrackingConfirmationEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { validateListingInquiry, type ListingInquiryState } from "@/lib/listing-validation";
import { newReference } from "@/lib/seller-validation";
import { notifyAdminEvent } from "@/lib/admin-notifications";

const MIN_FILL_MS = 3_000;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

export async function submitListingInquiry(_prev: ListingInquiryState, form: FormData): Promise<ListingInquiryState> {
  // 1. Honeypot: real visitors never see or fill this field. Bots get a silent, unsaved "success".
  if (typeof form.get("website") === "string" && (form.get("website") as string).trim() !== "") {
    return { status: "success", message: "Thank you. Your inquiry has been received." };
  }

  // 2. Timing check.
  const startedAt = Number(form.get("startedAt"));
  const elapsed = Date.now() - startedAt;
  if (!Number.isFinite(startedAt) || startedAt <= 0) {
    return { status: "error", message: "The form could not be verified. Please enable JavaScript, reload the page and try again." };
  }
  if (elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS) {
    return { status: "error", message: "Please review your inquiry and submit the form again." };
  }

  // 3. Rate limiting (per client and overall, separate buckets from the contact form).
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const perClient = rateLimit(`listing-ip:${ip}`, 5, 15 * 60 * 1000);
  const overall = rateLimit("listing-global", 60, 60 * 60 * 1000);
  if (!perClient.ok || !overall.ok) {
    const mins = Math.max(1, Math.ceil(Math.max(perClient.retryAfterSec, overall.retryAfterSec) / 60));
    return { status: "error", message: `Too many inquiries have been sent. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  // 4. Server-side validation and sanitisation.
  const result = validateListingInquiry(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  // 5. The listing must still exist and be publicly visible.
  const listingSlug = String(form.get("listing") ?? "");
  const listing = await db.listing.findFirst({
    where: { slug: listingSlug, published: true, archived: false },
    select: { id: true, title: true, slug: true },
  });
  if (!listing) {
    return { status: "error", message: "This listing is no longer available." };
  }

  // 6. Store first — the admin inbox is the delivery channel. Email is a best-effort notification.
  // Signed-in senders are linked so the inquiry shows under "My inquiries".
  const reference = newReference();
  const session = await getSession();
  try {
    const inquiry = await db.listingInquiry.create({
      data: {
        reference,
        listingId: listing.id,
        name: result.data.name,
        email: result.data.email,
        phone: result.data.phone || null,
        message: result.data.message,
        userId: session?.user.id ?? null,
      },
      select: { id: true },
    });
    void notifyAdminEvent({
      type: "listing_inquiry",
      actor: `${result.data.name} <${result.data.email}>`,
      details: {
        Reference: reference,
        Listing: listing.title,
        Phone: result.data.phone || "Not provided",
      },
      href: `/admin/inquiries/listing/${inquiry.id}`,
      sourceId: inquiry.id,
    });
  } catch {
    return {
      status: "error",
      message: "Your inquiry could not be recorded because of a server problem. Please try again shortly.",
      values: result.data,
    };
  }

  void sendTrackingConfirmationEmail({
    to: result.data.email,
    name: result.data.name,
    reference,
    received: `your inquiry about "${listing.title}"`,
    trackPath: "/track",
  })
    .then((confirmation) => {
      if (confirmation === "failed") console.warn("listing inquiry: confirmation email failed");
    })
    .catch(() => console.warn("listing inquiry: confirmation email request failed"));

  return {
    status: "success",
    reference,
    message: `Thank you — your inquiry about "${listing.title}" has been received. We will reply to ${result.data.email}.`,
  };
}
