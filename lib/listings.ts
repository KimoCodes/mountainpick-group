import { cache } from "react";
import { db } from "@/lib/db";
import type { ListingFilters, ListingCondition, ListingStatus } from "@/lib/listing-validation";

const imageOrder = { orderBy: { sortOrder: "asc" as const } };

/** Published, non-archived listings for the public marketplace (featured first). */
export const listPublishedListings = cache(async (filters: ListingFilters) => {
  return db.listing.findMany({
    where: {
      published: true,
      archived: false,
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.condition ? { condition: filters.condition } : {}),
      ...(filters.featured ? { featured: true } : {}),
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
    include: { images: imageOrder },
  });
});

export const getPublishedListing = cache(async (slug: string) => {
  return db.listing.findFirst({
    where: { slug, published: true, archived: false },
    include: { images: imageOrder },
  });
});

/** Distinct categories and per-condition counts across live listings (for filters and legends). */
export const getListingsFacets = cache(async () => {
  const rows = await db.listing.findMany({
    where: { published: true, archived: false },
    select: { category: true, condition: true },
  });
  const categories = [...new Set(rows.map((r) => r.category))].sort((a, b) => a.localeCompare(b));
  const conditionCounts = new Map<ListingCondition, number>();
  for (const row of rows) conditionCounts.set(row.condition, (conditionCounts.get(row.condition) ?? 0) + 1);
  return { categories, conditionCounts, total: rows.length };
});

export async function listPublishedListingSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db.listing.findMany({
    where: { published: true, archived: false },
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
    },
  });
}

export async function getListingAdminStats() {
  const [total, published, drafts, archived, featured, sold, unreadInquiries] = await Promise.all([
    db.listing.count(),
    db.listing.count({ where: { published: true, archived: false } }),
    db.listing.count({ where: { published: false, archived: false } }),
    db.listing.count({ where: { archived: true } }),
    db.listing.count({ where: { featured: true, published: true, archived: false } }),
    db.listing.count({ where: { status: "SOLD", published: true, archived: false } }),
    db.listingInquiry.count({ where: { read: false } }),
  ]);
  const recent = await db.listing.findMany({ orderBy: { updatedAt: "desc" }, take: 5 });
  return { total, published, drafts, archived, featured, sold, unreadInquiries, recent };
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

export async function listListingCategorySuggestions(): Promise<string[]> {
  const rows = await db.listing.findMany({ select: { category: true }, distinct: ["category"] });
  return rows.map((r) => r.category).sort((a, b) => a.localeCompare(b));
}

// ---------------------------------------------------------------------------
// Inquiry inbox
// ---------------------------------------------------------------------------

export async function listInboxInquiries(limit = 200) {
  return db.listingInquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { listing: { select: { slug: true, title: true } } },
  });
}

export type AdminInboxStats = { total: number; unread: number };

export async function getInboxStats(): Promise<AdminInboxStats> {
  const [total, unread] = await Promise.all([
    db.listingInquiry.count(),
    db.listingInquiry.count({ where: { read: false } }),
  ]);
  return { total, unread };
}

export async function countUnreadInquiries(): Promise<number> {
  return db.listingInquiry.count({ where: { read: false } });
}

export type { ListingStatus };
