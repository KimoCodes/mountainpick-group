"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { uniqueListingSlug } from "@/lib/listings";
import { isListingCategory, slugify } from "@/lib/listing-validation";
import { DIRECT_SUBMISSION_STATUSES, isSubmissionStatus, type SubmissionStatus } from "@/lib/seller-validation";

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
  await requireStaff();

  const id = readId(form);
  const status = String(form.get("status") ?? "");
  if (!id || !isSubmissionStatus(status) || !DIRECT_STATUSES.includes(status)) return;

  await db.sellerSubmission.updateMany({ where: { id }, data: { status } });
  revalidateSubmission(id);
}

export async function saveSubmissionNote(form: FormData): Promise<void> {
  await requireStaff();

  const id = readId(form);
  const adminNote = String(form.get("adminNote") ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 2000);
  if (!id) return;

  await db.sellerSubmission.updateMany({ where: { id }, data: { adminNote: adminNote || null } });
  revalidateSubmission(id);
}

/**
 * Approves a submission by converting it into a draft listing the admin can edit and publish.
 * Redirects to the new listing's edit page (redirect must stay outside any try/catch).
 */
export async function convertToListing(form: FormData): Promise<void> {
  await requireStaff();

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
    },
    select: { id: true },
  });

  await db.sellerSubmission.update({
    where: { id: submission.id },
    data: { status: "APPROVED", listingId: listing.id },
  });

  revalidateSubmission(id);
  redirect(`/admin/listings/${listing.id}`);
}
