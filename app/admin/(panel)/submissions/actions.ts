"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { uniqueListingSlug } from "@/lib/listings";
import { isListingCategory, slugify } from "@/lib/listing-validation";
import {
  DIRECT_SUBMISSION_STATUSES,
  isSubmissionStatus,
  SUBMISSION_STATUS_LABELS,
  type SubmissionStatus,
} from "@/lib/seller-validation";
import { notifyAdminEvent } from "@/lib/admin-notifications";
import { sendCommunicationEmail } from "@/lib/email";

/** Statuses an admin may set directly — APPROVED only happens via convertToListing. */
const DIRECT_STATUSES: readonly SubmissionStatus[] = DIRECT_SUBMISSION_STATUSES;

function revalidateSubmission(id?: string) {
  revalidatePath("/admin/submissions");
  revalidatePath("/admin");
  revalidatePath("/admin/listings");
  revalidatePath("/buy-sell");
  if (id) revalidatePath(`/admin/submissions/${id}`);
}

function readId(form: FormData): string | null {
  const id = String(form.get("id") ?? "");
  return id || null;
}

export async function setSubmissionStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setSubmissionStatus", async () => {
  await requireStaff();

  const id = readId(form);
  const status = String(form.get("status") ?? "");
  if (!id || !isSubmissionStatus(status) || !DIRECT_STATUSES.includes(status)) return;

  const submission = await db.sellerSubmission.findUnique({
    where: { id },
    select: {
      userId: true,
      name: true,
      email: true,
      reference: true,
      title: true,
      status: true,
    },
  });
  if (!submission) return;

  await db.sellerSubmission.updateMany({ where: { id }, data: { status } });

  // Tell the linked owner their submission moved.
  if (submission.userId && submission.status !== status) {
    await createNotification({
      userId: submission.userId,
      type: "system",
      title: "Submission status updated",
      body: `"${submission.title}" is now ${SUBMISSION_STATUS_LABELS[status]}.`,
      href: "/dashboard/projects",
    });
  }

  if (submission.status !== status) {
    void sendCommunicationEmail({
      to: submission.email,
      name: submission.name,
      subject: `Submission status updated: ${submission.title}`,
      eyebrow: "Seller submission update",
      messageLabel: "Status",
      message: `Your submission "${submission.title}" is now ${SUBMISSION_STATUS_LABELS[status]}.`,
      reference: submission.reference,
      trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/sell/status`,
      trackLabel: "Track your submission",
      eventType: "submission_status",
      sourceId: id,
    }).catch(() => console.warn("submissions: status email failed"));
  }

  revalidateSubmission(id);

  });
}

export async function saveSubmissionNote(form: FormData): Promise<void> {
  return withAdminActionLog("saveSubmissionNote", async () => {
  await requireStaff();

  const id = readId(form);
  const adminNote = String(form.get("adminNote") ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 2000);
  if (!id) return;

  await db.sellerSubmission.updateMany({ where: { id }, data: { adminNote: adminNote || null } });
  revalidateSubmission(id);

  });
}

/**
 * Approves a submission by converting it into a draft listing the admin can edit and publish.
 * Redirects to the new listing's edit page (redirect must stay outside any try/catch).
 */
export async function convertToListing(form: FormData): Promise<void> {
  return withAdminActionLog("convertToListing", async () => {
  const session = await requireStaff();

  const id = readId(form);
  if (!id) return;

  const submission = await db.sellerSubmission.findUnique({
    where: { id },
    select: {
      id: true,
      reference: true,
      title: true,
      category: true,
      description: true,
      condition: true,
      quantity: true,
      location: true,
      price: true,
      currency: true,
      status: true,
      listingId: true,
      userId: true,
      name: true,
      email: true,
    },
  });
  if (!submission) return;

  // Already converted — just take the admin to the listing.
  if (submission.listingId) {
    revalidateSubmission(id);
    redirect(`/admin/listings/${submission.listingId}`);
  }

  if (!isListingCategory(submission.category)) return;

  const slug = await uniqueListingSlug(slugify(submission.title));
  const summary = submission.description.replace(/\s+/g, " ").trim().slice(0, 300);

  const listing = await db.listing.create({
    data: {
      slug,
      title: submission.title,
      summary,
      description: submission.description,
      category: submission.category,
      condition: submission.condition,
      quantity: submission.quantity,
      location: submission.location,
      price: submission.price,
      currency: submission.currency,
      status: "ACTIVE",
      published: false, // draft — the admin reviews and publishes
      featured: false,
      archived: false,
      sortOrder: 0,
      // Link the listing back to the submitting developer (Phase 3).
      submitterId: submission.userId,
    },
    select: { id: true, title: true, category: true },
  });
  void notifyAdminEvent({
    type: "listing_created",
    actor: `${session.user.name} <${session.user.email}>`,
    details: {
      Title: listing.title,
      Category: listing.category,
      "Seller submission": submission.reference,
      Status: "Draft",
    },
    href: `/admin/listings/${listing.id}`,
    sourceId: listing.id,
  });

  await db.sellerSubmission.update({
    where: { id: submission.id },
    data: { status: "APPROVED", listingId: listing.id },
  });

  // Tell the linked owner their submission was approved and converted.
  if (submission.userId) {
    await createNotification({
      userId: submission.userId,
      type: "system",
      title: "Submission approved",
      body: `"${submission.title}" was approved and converted to a listing. It will appear on the marketplace once our team publishes it.`,
      href: "/dashboard/projects",
    });
  }

  void sendCommunicationEmail({
    to: submission.email,
    name: submission.name,
    subject: `Submission approved: ${submission.title}`,
    eyebrow: "Seller submission update",
    messageLabel: "Decision",
    message: `Your submission "${submission.title}" was approved and converted to a listing. It will appear on the marketplace once our team publishes it.`,
    reference: submission.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/sell/status`,
    trackLabel: "Track your submission",
    eventType: "submission_approved",
    sourceId: submission.id,
  }).catch(() => console.warn("submissions: approval email failed"));

  revalidateSubmission(id);
  redirect(`/admin/listings/${listing.id}`);

  });
}
