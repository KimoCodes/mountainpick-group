import { db } from "@/lib/db";
import type { SubmissionFilters, SubmissionStatus } from "@/lib/seller-validation";

// ---------------------------------------------------------------------------
// Seller submission review queue (admin)
// ---------------------------------------------------------------------------

export type SubmissionListItem = {
  id: string;
  reference: string;
  title: string;
  name: string;
  email: string;
  category: string;
  status: SubmissionStatus;
  createdAt: Date;
  updatedAt: Date;
  _count: { documents: number };
  listing: { id: string; published: boolean } | null;
};

export async function listSubmissions(filters: SubmissionFilters, limit = 200): Promise<SubmissionListItem[]> {
  return db.sellerSubmission.findMany({
    where: filters.status ? { status: filters.status } : {},
    orderBy: [{ createdAt: "desc" }],
    take: limit,
    select: {
      id: true,
      reference: true,
      title: true,
      name: true,
      email: true,
      category: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { documents: true } },
      listing: { select: { id: true, published: true } },
    },
  });
}

export type SubmissionDetail = {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string | null;
  organisation: string | null;
  title: string;
  category: string;
  description: string;
  condition: string;
  quantity: string | null;
  location: string | null;
  price: { toString(): string } | null;
  currency: string;
  status: SubmissionStatus;
  adminNote: string | null;
  /// Ownership attestation (Phase 3+ submissions; older rows predate tracking).
  ownershipConfirmed: boolean;
  ownershipConfirmedAt: Date | null;
  /// Signed-in account that submitted, when linked.
  user: { id: string; name: string; email: string; role: string | null } | null;
  createdAt: Date;
  updatedAt: Date;
  documents: { id: string; url: string; fileName: string }[];
  listing: { id: string; title: string; slug: string; published: boolean } | null;
};

export async function getSubmission(id: string): Promise<SubmissionDetail | null> {
  return db.sellerSubmission.findUnique({
    where: { id },
    select: {
      id: true,
      reference: true,
      name: true,
      email: true,
      phone: true,
      organisation: true,
      title: true,
      category: true,
      description: true,
      condition: true,
      quantity: true,
      location: true,
      price: true,
      currency: true,
      status: true,
      adminNote: true,
      ownershipConfirmed: true,
      ownershipConfirmedAt: true,
      user: { select: { id: true, name: true, email: true, role: true } },
      createdAt: true,
      updatedAt: true,
      documents: { orderBy: { createdAt: "asc" }, select: { id: true, url: true, fileName: true } },
      listing: { select: { id: true, title: true, slug: true, published: true } },
    },
  });
}

/** Badge count: submissions not yet picked up by the team. */
export async function countNewSubmissions(): Promise<number> {
  return db.sellerSubmission.count({ where: { status: "RECEIVED" } });
}

export async function getSubmissionStats(): Promise<Record<SubmissionStatus, number>> {
  const rows = await db.sellerSubmission.groupBy({ by: ["status"], _count: { _all: true } });
  const stats: Record<SubmissionStatus, number> = { RECEIVED: 0, UNDER_REVIEW: 0, APPROVED: 0, REJECTED: 0 };
  for (const row of rows) stats[row.status] = row._count._all;
  return stats;
}

export type MySubmissionListItem = {
  id: string;
  reference: string;
  title: string;
  category: string;
  status: SubmissionStatus;
  adminNote: string | null;
  ownershipConfirmed: boolean;
  createdAt: Date;
  updatedAt: Date;
  listing: { id: string; slug: string; title: string; published: boolean } | null;
};

/** Submissions made by a signed-in account ("My projects" dashboard). */
export async function listSubmissionsForUser(userId: string): Promise<MySubmissionListItem[]> {
  if (!userId) return [];
  return db.sellerSubmission.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      reference: true,
      title: true,
      category: true,
      status: true,
      adminNote: true,
      ownershipConfirmed: true,
      createdAt: true,
      updatedAt: true,
      listing: { select: { id: true, slug: true, title: true, published: true } },
    },
  });
}
