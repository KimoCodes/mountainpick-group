"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getSession } from "@/lib/admin-auth";
import { rateLimit } from "@/lib/rate-limit";
import { collectFiles, MAX_DOCUMENT_FILES, saveUpload } from "@/lib/uploads";
import { sendTrackingConfirmationEmail } from "@/lib/email";
import { newReference, normalizeReference, validateSellerForm, type SellerSubmitState } from "@/lib/seller-validation";
import { notifyAdminEvent } from "@/lib/admin-notifications";

const MIN_FILL_MS = 3_000;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

export async function submitSellerSubmission(
  _prev: SellerSubmitState,
  form: FormData,
): Promise<SellerSubmitState> {
  // 1. Honeypot: real visitors never see or fill this field. Bots get a silent, unsaved "success".
  if (typeof form.get("website") === "string" && (form.get("website") as string).trim() !== "") {
    return { status: "success", message: "Thank you. Your submission has been received." };
  }

  // 2. Timing check.
  const startedAt = Number(form.get("startedAt"));
  const elapsed = Date.now() - startedAt;
  if (!Number.isFinite(startedAt) || startedAt <= 0) {
    return {
      status: "error",
      message: "The form could not be verified. Please enable JavaScript, reload the page and try again.",
    };
  }
  if (elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS) {
    return { status: "error", message: "Please review your submission and send it again." };
  }

  // 3. Rate limiting (per client and overall, separate buckets from the other forms).
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const perClient = rateLimit(`sell-ip:${ip}`, 5, 15 * 60 * 1000);
  const overall = rateLimit("sell-global", 60, 60 * 60 * 1000);
  if (!perClient.ok || !overall.ok) {
    const mins = Math.max(1, Math.ceil(Math.max(perClient.retryAfterSec, overall.retryAfterSec) / 60));
    return {
      status: "error",
      message: `Too many submissions have been sent. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.`,
    };
  }

  // 4. Server-side validation and sanitisation (text fields only).
  const result = validateSellerForm(form);
  if (!result.ok) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      errors: result.errors,
      values: result.values,
    };
  }

  // 5. Supporting documents — saved to public/uploads/submissions/docs/ (gitignored).
  const files = collectFiles(form, "documents");
  if (files.length > MAX_DOCUMENT_FILES) {
    return {
      status: "error",
      message: `Please attach at most ${MAX_DOCUMENT_FILES} documents.`,
      values: result.data,
    };
  }
  const documents: { url: string; fileName: string }[] = [];
  for (const file of files) {
    const saved = await saveUpload(file, "document", "submissions");
    if (!saved.ok) {
      return { status: "error", message: saved.error, values: result.data };
    }
    documents.push({ url: saved.url, fileName: (file.name || "document").slice(0, 120) });
  }

  // 6. Store — the admin review queue is the delivery channel. Retries only on reference collision.
  // Signed-in accounts are linked (marketplace "My projects"); ownership was confirmed by the checkbox above.
  const session = await getSession();
  const data = {
    name: result.data.name,
    email: result.data.email,
    phone: result.data.phone || null,
    organisation: result.data.organisation || null,
    title: result.data.title,
    category: result.data.category,
    description: result.data.description,
    condition: "USED" as const,
    quantity: result.data.quantity || null,
    location: result.data.location || null,
    price: result.data.price === "" ? null : result.data.price,
    currency: result.data.currency,
    userId: session?.user.id ?? null,
    ownershipConfirmed: true,
    ownershipConfirmedAt: new Date(),
    documents: { create: documents },
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const submission = await db.sellerSubmission.create({ data: { ...data, reference: newReference() } });
      void notifyAdminEvent({
        type: "seller_submission",
        actor: `${submission.name} <${submission.email}>`,
        details: {
          Reference: submission.reference,
          Title: submission.title,
          Category: submission.category,
          Organisation: submission.organisation || "Not provided",
          Price: submission.price ? `${submission.price} ${submission.currency}` : "Not provided",
        },
        href: `/admin/submissions/${submission.id}`,
        sourceId: submission.id,
      });
      void sendTrackingConfirmationEmail({
        to: submission.email,
        name: submission.name,
        reference: submission.reference,
        received: `your submission "${submission.title}"`,
        trackPath: "/sell/status",
      })
        .then((confirmation) => {
          if (confirmation === "failed") console.warn("sell: confirmation email failed");
        })
        .catch(() => console.warn("sell: confirmation email request failed"));
      return {
        status: "success",
        reference: submission.reference,
        message: "Your submission has been received.",
      };
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== "P2002") break; // not a reference collision — fall through to the error below
    }
  }
  console.error("sell: submission could not be recorded");
  return {
    status: "error",
    message: "Your submission could not be recorded because of a server problem. Please try again shortly.",
    values: result.data,
  };
}

export type TrackState = {
  status: "idle" | "error" | "found";
  message?: string;
  submission?: {
    reference: string;
    title: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    /** Public listing slug once approved and published. */
    listingSlug: string | null;
  };
};

/** Looks up a submission by tracking code + email (the email acts as the lookup secret). */
export async function trackSubmission(_prev: TrackState, form: FormData): Promise<TrackState> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = rateLimit(`track-ip:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return {
      status: "error",
      message: `Too many lookups. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.`,
    };
  }

  const reference = normalizeReference(String(form.get("reference") ?? ""));
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!reference || !email) {
    return { status: "error", message: "Enter your tracking code and the email address you used." };
  }

  const submission = await db.sellerSubmission.findUnique({
    where: { reference },
    select: {
      reference: true,
      title: true,
      status: true,
      email: true,
      createdAt: true,
      updatedAt: true,
      listing: { select: { slug: true, published: true } },
    },
  });
  if (!submission || submission.email !== email) {
    return { status: "error", message: "No submission matches that tracking code and email address." };
  }

  return {
    status: "found",
    submission: {
      reference: submission.reference,
      title: submission.title,
      status: submission.status,
      createdAt: submission.createdAt,
      updatedAt: submission.updatedAt,
      listingSlug: submission.listing?.published ? submission.listing.slug : null,
    },
  };
}
