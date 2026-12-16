import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

/**
 * Global search (Phase 0 skeleton). Covers the published content that exists
 * today — projects, listings and partners — grouped by type. Later phases add
 * products, marketplace projects and developer profiles to the same shape.
 */

export type SearchResult = {
  type: "project" | "listing" | "partner";
  slug: string;
  title: string;
  summary: string;
  href: string;
};

export type SearchGroups = {
  query: string;
  projects: SearchResult[];
  listings: SearchResult[];
  partners: SearchResult[];
  total: number;
};

const MIN_QUERY = 2;
const MAX_PER_GROUP = 8;

function contains(q: string): Prisma.StringFilter {
  return { contains: q, mode: "insensitive" };
}

/** Runs the search. Short queries return empty groups (no DB hit). */
export async function searchAll(rawQuery: string): Promise<SearchGroups> {
  const query = rawQuery.trim().slice(0, 100);
  const empty: SearchGroups = { query, projects: [], listings: [], partners: [], total: 0 };
  if (query.length < MIN_QUERY) return empty;

  const [projects, listings, partners] = await Promise.all([
    db.project.findMany({
      where: { published: true, archived: false, OR: [{ title: contains(query) }, { summary: contains(query) }, { category: contains(query) }] },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: MAX_PER_GROUP,
      select: { slug: true, title: true, summary: true },
    }),
    db.listing.findMany({
      where: { published: true, archived: false, status: "ACTIVE", OR: [{ title: contains(query) }, { summary: contains(query) }, { category: contains(query) }] },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: MAX_PER_GROUP,
      select: { slug: true, title: true, summary: true },
    }),
    db.partner.findMany({
      where: { published: true, OR: [{ name: contains(query) }, { description: contains(query) }, { category: contains(query) }] },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: MAX_PER_GROUP,
      select: { slug: true, name: true, description: true },
    }),
  ]);

  const toResult = (type: SearchResult["type"], base: string) =>
    (rows: { slug: string; title?: string; name?: string; summary?: string; description?: string }[]): SearchResult[] =>
      rows.map((r) => ({
        type,
        slug: r.slug,
        title: r.title ?? r.name ?? "",
        summary: (r.summary ?? r.description ?? "").slice(0, 220),
        href: `${base}/${r.slug}`,
      }));

  const groups: SearchGroups = {
    query,
    projects: toResult("project", "/projects")(projects),
    listings: toResult("listing", "/buy-sell")(listings),
    partners: toResult("partner", "/partners")(partners),
    total: 0,
  };
  groups.total = groups.projects.length + groups.listings.length + groups.partners.length;
  return groups;
}
