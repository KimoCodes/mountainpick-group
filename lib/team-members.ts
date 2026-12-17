import { cache } from "react";
import { db } from "@/lib/db";

export const listPublishedTeamMembers = cache(async () => {
  return db.teamMember.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      role: true,
      description: true,
      photoUrl: true,
    },
  });
});

export const getPublishedTeamMember = cache(async (slug: string) => {
  return db.teamMember.findFirst({
    where: { slug, published: true },
    select: {
      id: true,
      slug: true,
      name: true,
      role: true,
      description: true,
      bio: true,
      photoUrl: true,
      updatedAt: true,
    },
  });
});

export async function listAllTeamMembers() {
  return db.teamMember.findMany({
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
  });
}

export async function getTeamMemberById(id: string) {
  return db.teamMember.findUnique({ where: { id } });
}

export async function teamMemberSlugExists(slug: string, excludeId?: string): Promise<boolean> {
  const row = await db.teamMember.findFirst({
    where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    select: { id: true },
  });
  return row !== null;
}

export async function listPublishedTeamMemberSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return db.teamMember.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}
