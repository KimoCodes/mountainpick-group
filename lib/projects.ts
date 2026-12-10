import { cache } from "react";
import { db } from "@/lib/db";
import type { ProjectFilters, ProjectStatus } from "@/lib/project-validation";

const imageOrder = { orderBy: { sortOrder: "asc" as const } };

/** Published, non-archived projects for the public portfolio (newest featured first). */
export const listPublishedProjects = cache(async (filters: ProjectFilters) => {
  return db.project.findMany({
    where: {
      published: true,
      archived: false,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.category ? { category: filters.category } : {}),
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

export const getPublishedProject = cache(async (slug: string) => {
  return db.project.findFirst({
    where: { slug, published: true, archived: false },
    include: { images: imageOrder, documents: { orderBy: { sortOrder: "asc" } } },
  });
});

/** Distinct categories and per-status counts across live projects (for filters and legends). */
export const getProjectFacets = cache(async () => {
  const rows = await db.project.findMany({
    where: { published: true, archived: false },
    select: { category: true, status: true },
  });
  const categories = [...new Set(rows.map((r) => r.category))].sort((a, b) => a.localeCompare(b));
  const statusCounts = new Map<ProjectStatus, number>();
  for (const row of rows) statusCounts.set(row.status, (statusCounts.get(row.status) ?? 0) + 1);
  return { categories, statusCounts, total: rows.length };
});

export async function listPublishedSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db.project.findMany({
    where: { published: true, archived: false },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listAllProjects() {
  return db.project.findMany({
    orderBy: [{ updatedAt: "desc" }],
    include: { _count: { select: { images: true, documents: true } } },
  });
}

export async function getProjectById(id: string) {
  return db.project.findFirst({
    where: { id },
    include: {
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      documents: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
}

export async function getAdminStats() {
  const [total, byStatus, published, drafts, archived, featured] = await Promise.all([
    db.project.count(),
    db.project.groupBy({ by: ["status"], _count: true }),
    db.project.count({ where: { published: true, archived: false } }),
    db.project.count({ where: { published: false, archived: false } }),
    db.project.count({ where: { archived: true } }),
    db.project.count({ where: { featured: true, published: true, archived: false } }),
  ]);
  const recent = await db.project.findMany({ orderBy: { updatedAt: "desc" }, take: 5 });
  return { total, published, drafts, archived, featured, byStatus, recent };
}

export async function slugExists(slug: string, excludeId?: string): Promise<boolean> {
  const row = await db.project.findFirst({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) }, select: { id: true } });
  return row !== null;
}

/** Appends -2, -3 … until the slug is free. */
export async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  if (!(await slugExists(base, excludeId))) return base;
  for (let n = 2; n < 500; n++) {
    const candidate = `${base}-${n}`;
    if (!(await slugExists(candidate, excludeId))) return candidate;
  }
  return `${base}-${Date.now()}`;
}

export async function listCategorySuggestions(): Promise<string[]> {
  const rows = await db.project.findMany({ select: { category: true }, distinct: ["category"] });
  return rows.map((r) => r.category).sort((a, b) => a.localeCompare(b));
}
