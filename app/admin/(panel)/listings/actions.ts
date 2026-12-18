"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { getListingById, listingSlugExists } from "@/lib/listings";
import { isListingCategory, validateListingForm, validateProductTiersJson, validateProductUpdateForm, type ListingFormErrors, type ListingFormValues } from "@/lib/listing-validation";
import { collectFiles, MAX_IMAGE_FILES, saveUpload } from "@/lib/uploads";
import { notifyAdminEvent } from "@/lib/admin-notifications";
import { sendCommunicationEmail } from "@/lib/email";

export type AdminListingState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: ListingFormErrors;
  values?: Partial<ListingFormValues>;
};

function revalidateListingPages(slug?: string) {
  revalidatePath("/buy-sell");
  revalidatePath("/buy-sell/[slug]", "page");
  if (slug) revalidatePath(`/buy-sell/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/listings");
}

async function handleUploads(
  form: FormData,
  title: string,
  existingImageCount: number,
): Promise<
  | { ok: true; coverImage: string | null; images: { url: string; alt: string; sortOrder: number }[] }
  | { ok: false; error: string }
> {
  const images: { url: string; alt: string; sortOrder: number }[] = [];

  const cover = collectFiles(form, "cover")[0];
  const gallery = collectFiles(form, "images");
  if ((cover ? 1 : 0) + gallery.length > MAX_IMAGE_FILES) {
    return { ok: false, error: `A listing can include at most ${MAX_IMAGE_FILES} images (cover included).` };
  }

  let coverImage: string | null = null;
  if (cover) {
    const saved = await saveUpload(cover, "image", "listings");
    if (!saved.ok) return { ok: false, error: saved.error };
    coverImage = saved.url;
    images.push({ url: saved.url, alt: `${title} cover image`, sortOrder: 0 });
  }

  let sortOrder = existingImageCount + (cover ? 1 : 0);
  for (const file of gallery) {
    const saved = await saveUpload(file, "image", "listings");
    if (!saved.ok) return { ok: false, error: saved.error };
    images.push({ url: saved.url, alt: `${title} image`, sortOrder: sortOrder++ });
  }

  return { ok: true, coverImage, images };
}

export async function createListing(_prev: AdminListingState, form: FormData): Promise<AdminListingState> {
  return withAdminActionLog("createListing", async () => {
  const session = await requireStaff();

  const result = validateListingForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }
  const { data } = result;

  if (await listingSlugExists(data.slug)) {
    return {
      status: "error",
      message: "That listing address is already in use. Choose a different one.",
      errors: { slug: "This address is already in use." },
      values: data,
    };
  }

  const uploads = await handleUploads(form, data.title, 0);
  if (!uploads.ok) return { status: "error", message: uploads.error, values: data };

  const listing = await db.listing.create({
    data: {
      ...data,
      price: data.price === "" ? null : data.price,
      demoUrl: data.demoUrl || null,
      licenseTerms: data.licenseTerms || null,
      version: data.version || null,
      coverImage: uploads.coverImage,
      images: { create: uploads.images },
    },
  });
  void notifyAdminEvent({
    type: "listing_created",
    actor: `${session.user.name} <${session.user.email}>`,
    details: {
      Title: listing.title,
      Category: listing.category,
      Status: listing.published ? "Published" : "Draft",
    },
    href: `/admin/listings/${listing.id}`,
    sourceId: listing.id,
  });

  revalidateListingPages(listing.slug);
  redirect(`/admin/listings/${listing.id}`);

  });
}

export async function updateListing(id: string, _prev: AdminListingState, form: FormData): Promise<AdminListingState> {
  return withAdminActionLog("updateListing", async () => {
  await requireStaff();

  const existing = await getListingById(id);
  if (!existing) return { status: "error", message: "This listing no longer exists." };

  const result = validateListingForm(form, { defaultCondition: existing.condition });
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }
  const { data } = result;

  if (await listingSlugExists(data.slug, id)) {
    return {
      status: "error",
      message: "That listing address is already in use. Choose a different one.",
      errors: { slug: "This address is already in use." },
      values: data,
    };
  }

  const uploads = await handleUploads(form, data.title, existing.images.length);
  if (!uploads.ok) return { status: "error", message: uploads.error, values: data };

  const removedImageIds = existing.images
    .filter((img) => form.get(`removeImage_${img.id}`) === "on")
    .map((img) => img.id);

  // Keep the existing cover unless it was removed or a new one was uploaded.
  const coverRemoved = existing.coverImage ? removedImageIds.some((imgId) => existing.images.find((i) => i.id === imgId)?.url === existing.coverImage) : false;
  const coverImage = uploads.coverImage ?? (coverRemoved ? null : existing.coverImage);

  const imageWrite =
    removedImageIds.length > 0 || uploads.images.length > 0
      ? {
          ...(removedImageIds.length > 0 ? { deleteMany: { id: { in: removedImageIds } } } : {}),
          ...(uploads.images.length > 0 ? { create: uploads.images } : {}),
        }
      : undefined;

  await db.listing.update({
    where: { id },
    data: {
      ...data,
      price: data.price === "" ? null : data.price,
      demoUrl: data.demoUrl || null,
      licenseTerms: data.licenseTerms || null,
      version: data.version || null,
      coverImage,
      ...(imageWrite ? { images: imageWrite } : {}),
    },
  });

  if (existing.submitterId) {
    const submitter = await db.user.findUnique({
      where: { id: existing.submitterId },
      select: { name: true, email: true },
    });
    if (submitter) {
      void sendCommunicationEmail({
        to: submitter.email,
        name: submitter.name,
        subject: `Listing updated: ${data.title}`,
        eyebrow: "Listing update",
        messageLabel: "Update",
        message: `Your listing "${data.title}" was updated by the Tensorafrica team.`,
        trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/buy-sell/${data.slug}`,
        trackLabel: "View listing",
        eventType: "listing_updated",
        sourceId: id,
        userId: existing.submitterId,
        category: "general",
      }).catch(() => console.warn("listings: update email failed"));
    }
  }

  revalidateListingPages(data.slug);
  redirect(`/admin/listings/${id}`);

  });
}

const TOGGLE_FLAGS = ["published", "archived", "featured"] as const;
type ToggleFlag = (typeof TOGGLE_FLAGS)[number];

export async function toggleListingFlag(form: FormData): Promise<void> {
  return withAdminActionLog("toggleListingFlag", async () => {
  const session = await requireStaff();

  const id = String(form.get("id") ?? "");
  const flag = String(form.get("flag") ?? "") as ToggleFlag;
  if (!id || !TOGGLE_FLAGS.includes(flag)) return;

  const listing = await db.listing.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      published: true,
      archived: true,
      featured: true,
      submitterId: true,
    },
  });
  if (!listing) return;
  if (flag === "published" && !listing.published && !isListingCategory(listing.category)) return;

  const nextValue = !listing[flag];
  await db.listing.update({ where: { id }, data: { [flag]: nextValue } });
  if (flag === "published" && nextValue) {
    void notifyAdminEvent({
      type: "listing_published",
      actor: `${session.user.name} <${session.user.email}>`,
      details: { Title: listing.title, Category: listing.category },
      href: `/admin/listings/${listing.id}`,
      sourceId: listing.id,
    });

    if (listing.submitterId) {
      const submitter = await db.user.findUnique({
        where: { id: listing.submitterId },
        select: { name: true, email: true },
      });
      if (submitter) {
        void sendCommunicationEmail({
          to: submitter.email,
          name: submitter.name,
          subject: `Listing published: ${listing.title}`,
          eyebrow: "Listing update",
          messageLabel: "Status",
          message: `Your listing "${listing.title}" has been published on the Tensorafrica marketplace.`,
          trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/buy-sell/${listing.slug}`,
          trackLabel: "View listing",
          eventType: "listing_published",
          sourceId: listing.id,
          userId: listing.submitterId,
          category: "general",
        }).catch(() => console.warn("listings: publish email failed"));
      }
    }
  }
  revalidateListingPages(listing.slug);

  });
}

export async function deleteListing(form: FormData): Promise<void> {
  return withAdminActionLog("deleteListing", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  if (!id) return;

  const listing = await db.listing.findUnique({ where: { id }, select: { slug: true } });
  if (!listing) return;

  await db.listing.delete({ where: { id } });
  revalidateListingPages(listing.slug);
  redirect("/admin/listings");

  });
}

// ---------------------------------------------------------------------------
// Product pricing tiers + changelog (Phase 2)
// ---------------------------------------------------------------------------

export type TiersState = {
  status: "idle" | "error" | "success";
  message?: string;
  /** Persisted rows (with real ids) returned on success so the form can resync. */
  rows?: { id: string; name: string; price: string; currency: string; description: string }[];
};

/**
 * Replaces the listing's pricing tiers with the submitted set.
 * Rows carrying an existing id are updated, new rows are created and
 * ids no longer present are deleted (orders keep their snapshots).
 */
export async function saveProductTiers(listingId: string, _prev: TiersState, form: FormData): Promise<TiersState> {
  return withAdminActionLog("saveProductTiers", async () => {
  await requireStaff();

  const listing = await db.listing.findUnique({ where: { id: listingId }, select: { id: true } });
  if (!listing) return { status: "error", message: "This listing no longer exists." };

  const result = validateProductTiersJson(form.get("tiers"));
  if (!result.ok) return { status: "error", message: result.error };

  const rows = result.rows;
  const existing = await db.productTier.findMany({ where: { listingId }, select: { id: true } });
  const existingIds = new Set(existing.map((t) => t.id));
  const keepIds = rows.filter((r) => r.id && existingIds.has(r.id)).map((r) => r.id);

  try {
    await db.$transaction([
      db.productTier.deleteMany({ where: { listingId, id: { notIn: keepIds } } }),
      ...rows.map((row, index) =>
        row.id && existingIds.has(row.id)
          ? db.productTier.update({
              where: { id: row.id },
              data: { name: row.name, price: row.price, currency: row.currency, description: row.description || null },
            })
          : db.productTier.create({
              data: {
                listingId,
                name: row.name,
                price: row.price,
                currency: row.currency,
                description: row.description || null,
                sortOrder: index,
              },
            }),
      ),
    ]);
  } catch {
    return { status: "error", message: "The pricing tiers could not be saved. Please try again." };
  }

  const saved = await db.productTier.findMany({
    where: { listingId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, price: true, currency: true, description: true },
  });

  revalidatePath(`/admin/listings/${listingId}`);
  revalidatePath("/buy-sell");
  revalidatePath("/buy-sell/[slug]", "page");
  return {
    status: "success",
    message: "Pricing tiers saved.",
    rows: saved.map((t) => ({ ...t, price: t.price.toString(), description: t.description ?? "" })),
  };

  });
}

export type ProductUpdateFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<"version" | "notes", string>>;
  values?: Partial<Record<"version" | "notes", string>>;
};

export async function addProductUpdate(listingId: string, _prev: ProductUpdateFormState, form: FormData): Promise<ProductUpdateFormState> {
  return withAdminActionLog("addProductUpdate", async () => {
  await requireStaff();

  const listing = await db.listing.findUnique({ where: { id: listingId }, select: { id: true } });
  if (!listing) return { status: "error", message: "This listing no longer exists." };

  const result = validateProductUpdateForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  try {
    await db.productUpdate.create({ data: { listingId, version: result.data.version, notes: result.data.notes } });
  } catch {
    return { status: "error", message: "The update could not be saved. Please try again." };
  }

  revalidatePath(`/admin/listings/${listingId}`);
  revalidatePath("/buy-sell");
  revalidatePath("/buy-sell/[slug]", "page");
  return { status: "idle" };

  });
}

export async function deleteProductUpdate(form: FormData): Promise<void> {
  return withAdminActionLog("deleteProductUpdate", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  const listingId = String(form.get("listingId") ?? "");
  if (!id || !listingId) return;

  await db.productUpdate.deleteMany({ where: { id, listingId } });
  revalidatePath(`/admin/listings/${listingId}`);
  revalidatePath("/buy-sell");
  revalidatePath("/buy-sell/[slug]", "page");

  });
}
