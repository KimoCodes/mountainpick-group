"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { normalizeReference } from "@/lib/seller-validation";
import type { InquiryStatus } from "@/lib/inquiry-workflow";
import type { ServiceRequestStatus } from "@/lib/service-request-validation";

export type TrackedInquiry = {
  reference: string;
  kind: "listing" | "contact" | "request";
  title: string;
  status: InquiryStatus | ServiceRequestStatus;
  createdAt: Date;
  updatedAt: Date;
  /** Set for listing inquiries — links the buyer back to the public listing. */
  listingSlug: string | null;
};

export type TrackInquiryState = {
  status: "idle" | "error" | "found";
  message?: string;
  inquiry?: TrackedInquiry;
};

/** Looks up an inquiry by tracking code + email (the email acts as the lookup secret). */
export async function trackInquiry(_prev: TrackInquiryState, form: FormData): Promise<TrackInquiryState> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = rateLimit(`track-inquiry-ip:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return {
      status: "error",
      message: `Too many lookups. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.`,
    };
  }

  const reference = normalizeReference(String(form.get("reference") ?? ""));
  const email = String(form.get("email") ?? "").trim();
  if (!reference || !email) {
    return { status: "error", message: "Enter your tracking code and the email address you used." };
  }

  const listing = await db.listingInquiry.findFirst({
    where: { reference, email: { equals: email, mode: "insensitive" } },
    select: {
      reference: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      listing: { select: { title: true, slug: true } },
    },
  });
  if (listing) {
    return {
      status: "found",
      inquiry: {
        reference: listing.reference,
        kind: "listing",
        title: listing.listing.title,
        status: listing.status,
        createdAt: listing.createdAt,
        updatedAt: listing.updatedAt,
        listingSlug: listing.listing.slug,
      },
    };
  }

  const contact = await db.contactInquiry.findFirst({
    where: { reference, email: { equals: email, mode: "insensitive" } },
    select: { reference: true, status: true, createdAt: true, updatedAt: true, subject: true },
  });
  if (contact) {
    return {
      status: "found",
      inquiry: {
        reference: contact.reference,
        kind: "contact",
        title: contact.subject,
        status: contact.status,
        createdAt: contact.createdAt,
        updatedAt: contact.updatedAt,
        listingSlug: null,
      },
    };
  }

  const request = await db.serviceRequest.findFirst({
    where: { reference, email: { equals: email, mode: "insensitive" } },
    select: { reference: true, status: true, createdAt: true, updatedAt: true, title: true },
  });
  if (request) {
    return {
      status: "found",
      inquiry: {
        reference: request.reference,
        kind: "request",
        title: request.title,
        status: request.status,
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
        listingSlug: null,
      },
    };
  }

  return { status: "error", message: "No inquiry or project request matches that tracking code and email address." };
}
