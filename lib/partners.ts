import { cache } from "react";
import { db } from "@/lib/db";
import type { PartnerFilters } from "@/lib/partner-validation";

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

/** Published partners for the public showcase (featured first). */
export const listPublishedPartners = cache(async (filters: PartnerFilters) => {
  return db.partner.findMany({
    where: {
      published: true,
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.featured ? { featured: true } : {}),
      ...(filters.q
        ? {
            OR: [
              { name: { contains: filters.q, mode: "insensitive" } },
              { category: { contains: filters.q, mode: "insensitive" } },
              { collaborationType: { contains: filters.q, mode: "insensitive" } },
              { description: { contains: filters.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      logoUrl: true,
      website: true,
      category: true,
      collaborationType: true,
      description: true,
      featured: true,
    },
  });
});

export const getPublishedPartner = cache(async (slug: string) => {
  return db.partner.findFirst({
    where: { slug, published: true },
    select: {
      id: true,
      slug: true,
      name: true,
      logoUrl: true,
      website: true,
      category: true,
      collaborationType: true,
      description: true,
      featured: true,
      updatedAt: true,
      projects: {
        where: { published: true, archived: false },
        select: { slug: true, title: true, summary: true, status: true, coverImage: true },
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      },
    },
  });
});

/** Distinct categories and counts across live partners (for the filter bar). */
export const getPartnerFacets = cache(async () => {
  const rows = await db.partner.findMany({
    where: { published: true },
    select: { category: true, featured: true },
  });
  const categories = [...new Set(rows.map((r) => r.category))].sort((a, b) => a.localeCompare(b));
  const featuredCount = rows.filter((r) => r.featured).length;
  return { categories, featuredCount, total: rows.length };
});

export async function listPublishedPartnerSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db.partner.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listAllPartners() {
  return db.partner.findMany({
    orderBy: [{ updatedAt: "desc" }],
    include: { _count: { select: { projects: true } } },
  });
}

export async function getPartnerById(id: string) {
  return db.partner.findFirst({
    where: { id },
    include: { projects: { select: { id: true, title: true } } },
  });
}

export async function partnerSlugExists(slug: string, excludeId?: string): Promise<boolean> {
  const row = await db.partner.findFirst({
    where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    select: { id: true },
  });
  return row !== null;
}

export async function listPartnerCategorySuggestions(): Promise<string[]> {
  const rows = await db.partner.findMany({ select: { category: true }, distinct: ["category"] });
  return rows.map((r) => r.category).sort((a, b) => a.localeCompare(b));
}

/** Options for the "joint projects" multi-select on the admin form. */
export async function listProjectOptions(): Promise<{ id: string; title: string }[]> {
  return db.project.findMany({
    select: { id: true, title: true },
    orderBy: [{ archived: "asc" }, { updatedAt: "desc" }],
  });
}
