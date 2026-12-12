"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { getListingById, listingSlugExists } from "@/lib/listings";
import { isListingCategory, validateListingForm, type ListingFormErrors, type ListingFormValues } from "@/lib/listing-validation";
import { collectFiles, MAX_IMAGE_FILES, saveUpload } from "@/lib/uploads";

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
  await requireStaff();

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
      coverImage: uploads.coverImage,
      images: { create: uploads.images },
    },
  });

  revalidateListingPages(listing.slug);
  redirect(`/admin/listings/${listing.id}`);
}

export async function updateListing(id: string, _prev: AdminListingState, form: FormData): Promise<AdminListingState> {
  await requireStaff();

  const existing = await getListingById(id);
  if (!existing) return { status: "error", message: "This listing no longer exists." };

  const result = validateListingForm(form);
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
      coverImage,
      ...(imageWrite ? { images: imageWrite } : {}),
    },
  });

  revalidateListingPages(data.slug);
  redirect(`/admin/listings/${id}`);
}

const TOGGLE_FLAGS = ["published", "archived", "featured"] as const;
type ToggleFlag = (typeof TOGGLE_FLAGS)[number];

export async function toggleListingFlag(form: FormData): Promise<void> {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  const flag = String(form.get("flag") ?? "") as ToggleFlag;
  if (!id || !TOGGLE_FLAGS.includes(flag)) return;

  const listing = await db.listing.findUnique({ where: { id }, select: { id: true, slug: true, category: true, published: true, archived: true, featured: true } });
  if (!listing) return;
  if (flag === "published" && !listing.published && !isListingCategory(listing.category)) return;

  await db.listing.update({ where: { id }, data: { [flag]: !listing[flag] } });
  revalidateListingPages(listing.slug);
}

export async function deleteListing(form: FormData): Promise<void> {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  if (!id) return;

  const listing = await db.listing.findUnique({ where: { id }, select: { slug: true } });
  if (!listing) return;

  await db.listing.delete({ where: { id } });
  revalidateListingPages(listing.slug);
  redirect("/admin/listings");
}
