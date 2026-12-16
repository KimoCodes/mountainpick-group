import { cache } from "react";
import { db } from "@/lib/db";
import { LISTING_CATEGORIES, type ListingFilters, type ListingStatus } from "@/lib/listing-validation";

const imageOrder = { orderBy: { sortOrder: "asc" as const } };
const tierOrder = { orderBy: [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }] };
const updateOrder = { orderBy: { createdAt: "desc" as const } };

/** Published, non-archived listings for the public marketplace (featured first). */
export const listPublishedListings = cache(async (filters: ListingFilters) => {
  return db.listing.findMany({
    where: {
      published: true,
      archived: false,
      category: filters.category ?? { in: [...LISTING_CATEGORIES] },
      ...(filters.kind ? { kind: filters.kind } : {}),
      ...(filters.q
        ? {
            OR: [
              { title: { contains: filters.q, mode: "insensitive" } },
              { summary: { contains: filters.q, mode: "insensitive" } },
              { description: { contains: filters.q, mode: "insensitive" } },
              { category: { contains: filters.q, mode: "insensitive" } },
              { location: { contains: filters.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
    include: { images: imageOrder, tiers: tierOrder },
  });
});

export const getPublishedListing = cache(async (slug: string) => {
  return db.listing.findFirst({
    where: { slug, published: true, archived: false, category: { in: [...LISTING_CATEGORIES] } },
    include: {
      images: imageOrder,
      tiers: tierOrder,
      productUpdates: updateOrder,
      submitter: { select: { id: true, name: true, developerProfile: { select: { userId: true } } } },
    },
  });
});

export async function listPublishedListingSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db.listing.findMany({
    where: { published: true, archived: false, category: { in: [...LISTING_CATEGORIES] } },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listAllListings() {
  return db.listing.findMany({
    orderBy: [{ updatedAt: "desc" }],
    include: { _count: { select: { images: true, inquiries: true } } },
  });
}

export async function getListingById(id: string) {
  return db.listing.findFirst({
    where: { id },
    include: {
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      inquiries: { orderBy: { createdAt: "desc" } },
      tiers: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      productUpdates: { orderBy: { createdAt: "desc" } },
      _count: { select: { orders: true } },
    },
  });
}

export async function getListingAdminStats() {
  const [total, published, drafts, archived, featured, sold, unreadInquiries, products] = await Promise.all([
    db.listing.count(),
    db.listing.count({ where: { published: true, archived: false } }),
    db.listing.count({ where: { published: false, archived: false } }),
    db.listing.count({ where: { archived: true } }),
    db.listing.count({ where: { featured: true, published: true, archived: false } }),
    db.listing.count({ where: { status: "SOLD", published: true, archived: false } }),
    db.listingInquiry.count({ where: { read: false } }),
    db.listing.count({ where: { kind: "PRODUCT", published: true, archived: false } }),
  ]);
  const recent = await db.listing.findMany({ orderBy: { updatedAt: "desc" }, take: 5 });
  return { total, published, drafts, archived, featured, sold, unreadInquiries, products, recent };
}

export async function listingSlugExists(slug: string, excludeId?: string): Promise<boolean> {
  const row = await db.listing.findFirst({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) }, select: { id: true } });
  return row !== null;
}

/** Appends -2, -3 … until the slug is free. */
export async function uniqueListingSlug(base: string, excludeId?: string): Promise<string> {
  if (!(await listingSlugExists(base, excludeId))) return base;
  for (let n = 2; n < 500; n++) {
    const candidate = `${base}-${n}`;
    if (!(await listingSlugExists(candidate, excludeId))) return candidate;
  }
  return `${base}-${Date.now()}`;
}

// Inquiry inbox queries live in lib/inquiries.ts (they span listing + contact inquiries).

export type { ListingStatus };
