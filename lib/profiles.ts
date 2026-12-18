/**
 * Developer profile data access (marketplace line).
 * Profiles are public; only the owner may edit theirs.
 */
import { cache } from "react";
import { db } from "@/lib/db";
import type { ProfileFormValues } from "@/lib/profile-validation";

export type ProfileRecord = ProfileFormValues & { id: string };

/** The signed-in developer's profile row (null when never created).
 * Nullable DB columns are normalised to "" so the record matches ProfileFormValues. */
export async function getProfileForUser(userId: string): Promise<ProfileRecord | null> {
  if (!userId) return null;
  const row = await db.developerProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      headline: true,
      bio: true,
      skills: true,
      location: true,
      website: true,
      github: true,
      linkedin: true,
    },
  });
  if (!row) return null;
  return {
    ...row,
    location: row.location ?? "",
    website: row.website ?? "",
    github: row.github ?? "",
    linkedin: row.linkedin ?? "",
  };
}

/** Creates or replaces the developer's profile in one step. */
export async function upsertProfile(userId: string, data: ProfileFormValues): Promise<void> {
  await db.developerProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: { ...data },
  });
}

export type ProfileListItem = {
  userId: string;
  name: string;
  image: string | null;
  headline: string;
  bio: string;
  skills: string[];
  location: string | null;
};

/** Public directory filters (all optional, normalised by the page). */
export type ProfileFilters = {
  q: string;
  skill: string;
};

/**
 * Public developer directory. Only profiles belonging to developer-role
 * accounts are listed; optional free-text and skill filters.
 */
export const listPublicProfiles = cache(async (filters: ProfileFilters): Promise<ProfileListItem[]> => {
  const q = filters.q.trim().slice(0, 100);
  const skill = filters.skill.trim().slice(0, 40);

  const rows = await db.developerProfile.findMany({
    where: {
      user: { role: "developer" },
      ...(skill ? { skills: { has: skill } } : {}),
      ...(q
        ? {
            OR: [
              { user: { name: { contains: q, mode: "insensitive" } } },
              { headline: { contains: q, mode: "insensitive" } },
              { bio: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 200,
    select: {
      userId: true,
      headline: true,
      bio: true,
      skills: true,
      location: true,
      user: { select: { name: true, image: true } },
    },
  });

  return rows.map((r) => ({
    userId: r.userId,
    name: r.user.name,
    image: r.user.image,
    headline: r.headline,
    bio: r.bio,
    skills: r.skills,
    location: r.location,
  }));
});

export type PublicProfile = ProfileListItem & {
  website: string | null;
  github: string | null;
  linkedin: string | null;
  listings: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    kind: string;
    coverImage: string | null;
    price: string | null;
    currency: string;
  }[];
};

/** One public profile with the developer's live marketplace projects. */
export const getPublicProfile = cache(async (userId: string): Promise<PublicProfile | null> => {
  if (!userId) return null;
  const row = await db.developerProfile.findUnique({
    where: { userId },
    select: {
      userId: true,
      headline: true,
      bio: true,
      skills: true,
      location: true,
      website: true,
      github: true,
      linkedin: true,
      user: {
        select: {
          name: true,
          image: true,
          role: true,
          submittedListings: {
            where: { published: true, archived: false },
            orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
            select: {
              id: true,
              slug: true,
              title: true,
              summary: true,
              category: true,
              kind: true,
              coverImage: true,
              price: true,
              currency: true,
            },
          },
        },
      },
    },
  });
  if (!row || row.user.role !== "developer") return null;

  return {
    userId: row.userId,
    name: row.user.name,
    image: row.user.image,
    headline: row.headline,
    bio: row.bio,
    skills: row.skills,
    location: row.location,
    website: row.website,
    github: row.github,
    linkedin: row.linkedin,
    listings: row.user.submittedListings.map((l) => ({
      id: l.id,
      slug: l.slug,
      title: l.title,
      summary: l.summary,
      category: l.category,
      kind: l.kind,
      coverImage: l.coverImage,
      price: l.price?.toString() ?? null,
      currency: l.currency,
    })),
  };
});

/** Distinct skills across public profiles — powers the directory filter chips. */
export const getProfileSkillFacets = cache(async (): Promise<string[]> => {
  const rows = await db.developerProfile.findMany({
    where: { user: { role: "developer" } },
    select: { skills: true },
    take: 500,
  });
  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const skill of row.skills) counts.set(skill, (counts.get(skill) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([skill]) => skill)
    .slice(0, 30);
});
