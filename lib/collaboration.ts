/**
 * Developer collaboration data access (Phase 4): projects, join requests,
 * collaborators, agreements, files and moderation queues.
 */
import { cache } from "react";
import { db } from "@/lib/db";
import type { CollabTermsValue } from "@/lib/collab-validation";

export type CollabProjectListItem = {
  id: string;
  title: string;
  summary: string;
  rolesNeeded: string[];
  skillsNeeded: string[];
  terms: CollabTermsValue;
  createdAt: Date;
  owner: { id: string; name: string };
  _count: { collaborators: number; requests: number };
};

/** Public directory of open collaboration projects (q / skill / terms filters). */
export async function listOpenCollaborationProjects(
  opts: { q?: string; skill?: string; terms?: string } = {},
): Promise<CollabProjectListItem[]> {
  const q = opts.q?.trim().slice(0, 100) ?? "";
  const skill = opts.skill?.trim().slice(0, 40) ?? "";
  const terms = opts.terms?.trim().slice(0, 30) ?? "";

  return db.collaborationProject.findMany({
    where: {
      open: true,
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
              { owner: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
      ...(skill ? { skillsNeeded: { has: skill } } : {}),
      ...(terms && (["VOLUNTEER", "PAID", "REVENUE_SHARE"] as string[]).includes(terms)
        ? { terms: terms as CollabTermsValue }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      title: true,
      summary: true,
      rolesNeeded: true,
      skillsNeeded: true,
      terms: true,
      createdAt: true,
      owner: { select: { id: true, name: true } },
      _count: { select: { collaborators: true, requests: true } },
    },
  });
}

/** Distinct skills across open projects — filter chips. */
export async function getCollabSkillFacets(): Promise<{ skill: string; count: number }[]> {
  const rows = await db.collaborationProject.findMany({
    where: { open: true },
    select: { skillsNeeded: true },
    take: 500,
  });
  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const skill of row.skillsNeeded) counts.set(skill, (counts.get(skill) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill))
    .slice(0, 20);
}

export type CollabProjectDetail = {
  id: string;
  ownerId: string;
  listingId: string | null;
  title: string;
  summary: string;
  description: string;
  rolesNeeded: string[];
  skillsNeeded: string[];
  terms: CollabTermsValue;
  termsNote: string | null;
  open: boolean;
  createdAt: Date;
  updatedAt: Date;
  owner: { id: string; name: string; email: string };
  listing: { slug: string; title: string } | null;
  _count: { collaborators: number; requests: number; files: number; messages: number };
};

export const getCollaborationProject = cache(async (id: string): Promise<CollabProjectDetail | null> => {
  if (!id) return null;
  return db.collaborationProject.findUnique({
    where: { id },
    select: {
      id: true,
      ownerId: true,
      listingId: true,
      title: true,
      summary: true,
      description: true,
      rolesNeeded: true,
      skillsNeeded: true,
      terms: true,
      termsNote: true,
      open: true,
      createdAt: true,
      updatedAt: true,
      owner: { select: { id: true, name: true, email: true } },
      listing: { select: { slug: true, title: true } },
      _count: { select: { collaborators: true, requests: true, files: true, messages: true } },
    },
  });
});

/** Viewers: the owner, collaborators, or anyone while the project is open. */
export function canViewCollabProject(
  project: { ownerId: string; open: boolean },
  viewerId: string | null,
): boolean {
  if (!viewerId) return project.open;
  return project.open || viewerId === project.ownerId;
}

export type CollabRequestItem = {
  id: string;
  message: string;
  status: string;
  createdAt: Date;
  requester: { id: string; name: string; email: string };
};

/** Pending-first join requests for a project (owner view). */
export async function listProjectRequests(projectId: string): Promise<CollabRequestItem[]> {
  return db.collaborationRequest.findMany({
    where: { projectId },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      message: true,
      status: true,
      createdAt: true,
      requester: { select: { id: true, name: true, email: true } },
    },
  });
}

export type MyCollabProjectItem = {
  id: string;
  title: string;
  open: boolean;
  terms: CollabTermsValue;
  createdAt: Date;
  _count: { collaborators: number; requests: number; files: number; messages: number };
};

/** The owner's collaboration projects with management counts. */
export async function listMyCollabProjects(ownerId: string): Promise<MyCollabProjectItem[]> {
  return db.collaborationProject.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      open: true,
      terms: true,
      createdAt: true,
      _count: {
        select: { collaborators: true, requests: true, files: true, messages: true },
      },
    },
  });
}

export type SentCollabRequestItem = {
  id: string;
  status: string;
  message: string;
  createdAt: Date;
  project: { id: string; title: string; ownerId: string };
};

/** Join requests the signed-in developer has sent (with status). */
export async function listCollabRequestsForUser(userId: string): Promise<SentCollabRequestItem[]> {
  return db.collaborationRequest.findMany({
    where: { requesterId: userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      status: true,
      message: true,
      createdAt: true,
      project: { select: { id: true, title: true, ownerId: true } },
    },
  });
}

/** Member user ids for a project (owner excluded). */
export async function getCollaboratorIds(projectId: string): Promise<string[]> {
  const rows = await db.collaborator.findMany({
    where: { projectId },
    select: { userId: true },
  });
  return rows.map((r) => r.userId);
}

export async function isCollaborator(projectId: string, userId: string): Promise<boolean> {
  if (!userId) return false;
  const row = await db.collaborator.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });
  return Boolean(row);
}

/** True when the user has signed the project's collaboration agreement. */
export async function hasProjectAgreement(projectId: string, userId: string): Promise<boolean> {
  if (!userId) return false;
  const row = await db.projectAgreement.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });
  return Boolean(row);
}

/** True when either user has blocked the other. */
export async function isBlockedBetween(a: string, b: string): Promise<boolean> {
  if (!a || !b || a === b) return false;
  const row = await db.block.findFirst({
    where: {
      OR: [
        { blockerId: a, blockedId: b },
        { blockerId: b, blockedId: a },
      ],
    },
    select: { id: true },
  });
  return Boolean(row);
}

/** Directional: is `a` blocking `b`? */
export async function isBlocking(a: string, b: string): Promise<boolean> {
  if (!a || !b || a === b) return false;
  const row = await db.block.findUnique({
    where: { blockerId_blockedId: { blockerId: a, blockedId: b } },
    select: { blockerId: true },
  });
  return Boolean(row);
}

// ---------------------------------------------------------------------------
// Moderation (admin)
// ---------------------------------------------------------------------------

export type AdminReportItem = {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  details: string | null;
  status: string;
  resolution: string | null;
  createdAt: Date;
  reporter: { id: string; name: string; email: string };
};

/** Reports for the admin queue, newest first (optionally filtered by status). */
export async function listReports(status?: "OPEN" | "RESOLVED" | "DISMISSED"): Promise<AdminReportItem[]> {
  return db.report.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      targetType: true,
      targetId: true,
      reason: true,
      details: true,
      status: true,
      resolution: true,
      createdAt: true,
      reporter: { select: { id: true, name: true, email: true } },
    },
  });
}

export async function getReport(id: string): Promise<AdminReportItem | null> {
  if (!id) return null;
  return db.report.findUnique({
    where: { id },
    select: {
      id: true,
      targetType: true,
      targetId: true,
      reason: true,
      details: true,
      status: true,
      resolution: true,
      createdAt: true,
      reporter: { select: { id: true, name: true, email: true } },
    },
  });
}

/** Badge count: unresolved reports. */
export async function countOpenReports(): Promise<number> {
  return db.report.count({ where: { status: "OPEN" } });
}
