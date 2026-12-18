import { db } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { STAFF_ROLES } from "@/lib/roles";
import type { InboxFilters, InquiryStatus, InquiryType } from "@/lib/inquiry-workflow";

// ---------------------------------------------------------------------------
// Inbox queries — merged across listing and contact inquiries.
// ---------------------------------------------------------------------------

const listingRef = { select: { slug: true, title: true } } as const;
const assigneeRef = { select: { id: true, name: true } } as const;
const noteAuthor = { select: { name: true } } as const;

function todayWindow(): { start: Date; end: Date } {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

function listingWhere(filters: InboxFilters, meId: string): Prisma.ListingInquiryWhereInput {
  const where: Prisma.ListingInquiryWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.assignee === "me") where.assignedToId = meId;
  if (filters.assignee === "unassigned") where.assignedToId = null;
  if (filters.due) {
    const { start, end } = todayWindow();
    where.followUpAt = filters.due === "overdue" ? { lt: start } : { gte: start, lt: end };
    if (!filters.status) where.status = { not: "CLOSED" };
  }
  return where;
}

function contactWhere(filters: InboxFilters, meId: string): Prisma.ContactInquiryWhereInput {
  const where: Prisma.ContactInquiryWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.assignee === "me") where.assignedToId = meId;
  if (filters.assignee === "unassigned") where.assignedToId = null;
  if (filters.due) {
    const { start, end } = todayWindow();
    where.followUpAt = filters.due === "overdue" ? { lt: start } : { gte: start, lt: end };
    if (!filters.status) where.status = { not: "CLOSED" };
  }
  return where;
}

export type InboxListItem =
  | {
      type: "listing";
      id: string;
      listingId: string;
      name: string;
      email: string;
      phone: string | null;
      message: string;
      read: boolean;
      status: InquiryStatus;
      followUpAt: Date | null;
      createdAt: Date;
      assignedTo: { id: string; name: string } | null;
      listing: { slug: string; title: string };
    }
  | {
      type: "contact";
      id: string;
      name: string;
      email: string;
      organisation: string | null;
      category: string;
      subject: string;
      message: string;
      projectSlug: string | null;
      read: boolean;
      status: InquiryStatus;
      followUpAt: Date | null;
      createdAt: Date;
      assignedTo: { id: string; name: string } | null;
    };

export async function listInboxInquiries(
  filters: InboxFilters,
  meId: string,
  limit = 200,
): Promise<InboxListItem[]> {
  if (filters.type === "listing") {
    const rows = await db.listingInquiry.findMany({
      where: listingWhere(filters, meId),
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { listing: listingRef, assignedTo: assigneeRef },
    });
    return rows.map((row) => ({ type: "listing", ...row }));
  }

  if (filters.type === "contact") {
    const rows = await db.contactInquiry.findMany({
      where: contactWhere(filters, meId),
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { assignedTo: assigneeRef },
    });
    return rows.map((row) => ({ type: "contact", ...row }));
  }

  const [listingRows, contactRows] = await Promise.all([
    db.listingInquiry.findMany({
      where: listingWhere(filters, meId),
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { listing: listingRef, assignedTo: assigneeRef },
    }),
    db.contactInquiry.findMany({
      where: contactWhere(filters, meId),
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { assignedTo: assigneeRef },
    }),
  ]);

  const merged: InboxListItem[] = [
    ...listingRows.map((row) => ({ type: "listing" as const, ...row })),
    ...contactRows.map((row) => ({ type: "contact" as const, ...row })),
  ];
  merged.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return merged.slice(0, limit);
}

export type AdminInboxStats = {
  total: number;
  unread: number;
  /** status = NEW across both types — the nav badge. */
  newCount: number;
  /** status != CLOSED across both types. */
  open: number;
};

export async function getInboxStats(): Promise<AdminInboxStats> {
  const [lt, lu, ln, lo, ct, cu, cn, co] = await Promise.all([
    db.listingInquiry.count(),
    db.listingInquiry.count({ where: { read: false } }),
    db.listingInquiry.count({ where: { status: "NEW" } }),
    db.listingInquiry.count({ where: { status: { not: "CLOSED" } } }),
    db.contactInquiry.count(),
    db.contactInquiry.count({ where: { read: false } }),
    db.contactInquiry.count({ where: { status: "NEW" } }),
    db.contactInquiry.count({ where: { status: { not: "CLOSED" } } }),
  ]);
  return { total: lt + ct, unread: lu + cu, newCount: ln + cn, open: lo + co };
}

/** Badge count for the admin nav: inquiries still in NEW. */
export async function countNewInquiries(): Promise<number> {
  const [listing, contact] = await Promise.all([
    db.listingInquiry.count({ where: { status: "NEW" } }),
    db.contactInquiry.count({ where: { status: "NEW" } }),
  ]);
  return listing + contact;
}

export type InboxNote = {
  id: string;
  body: string;
  createdAt: Date;
  author: { name: string } | null;
};

export type InboxDetail =
  | ({
      type: "listing";
      id: string;
      listingId: string;
      name: string;
      email: string;
      phone: string | null;
      message: string;
      read: boolean;
      status: InquiryStatus;
      assignedToId: string | null;
      userId: string | null;
      followUpAt: Date | null;
      createdAt: Date;
      updatedAt: Date;
      assignedTo: { id: string; name: string } | null;
      listing: { slug: string; title: string };
      notes: InboxNote[];
    })
  | ({
      type: "contact";
      id: string;
      name: string;
      email: string;
      organisation: string | null;
      category: string;
      subject: string;
      message: string;
      projectSlug: string | null;
      read: boolean;
      status: InquiryStatus;
      assignedToId: string | null;
      userId: string | null;
      followUpAt: Date | null;
      createdAt: Date;
      updatedAt: Date;
      assignedTo: { id: string; name: string } | null;
      notes: InboxNote[];
    });

async function listNotes(type: InquiryType, id: string): Promise<InboxNote[]> {
  return db.inquiryNote.findMany({
    where: { inquiryType: type, inquiryId: id },
    orderBy: { createdAt: "asc" },
    include: { author: noteAuthor },
  });
}

export async function getInboxInquiry(type: InquiryType, id: string): Promise<InboxDetail | null> {
  if (type === "listing") {
    const row = await db.listingInquiry.findUnique({
      where: { id },
      include: { listing: listingRef, assignedTo: assigneeRef },
    });
    if (!row) return null;
    return { type: "listing", ...row, notes: await listNotes("listing", id) };
  }

  const row = await db.contactInquiry.findUnique({
    where: { id },
    include: { assignedTo: assigneeRef },
  });
  if (!row) return null;
  return { type: "contact", ...row, notes: await listNotes("contact", id) };
}

/** Staff users available as inquiry assignees. */
export async function listStaffMembers() {
  return db.user.findMany({
    where: { role: { in: [...STAFF_ROLES] } },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: { id: true, name: true, email: true, role: true },
  });
}

export type MyInquiryItem =
  | {
      type: "listing";
      id: string;
      reference: string;
      subject: string;
      message: string;
      status: InquiryStatus;
      createdAt: Date;
      href: string;
    }
  | {
      type: "contact";
      id: string;
      reference: string;
      subject: string;
      message: string;
      status: InquiryStatus;
      createdAt: Date;
      href: null;
    };

/** Inquiries sent by a signed-in account ("My inquiries" dashboard). */
export async function listInquiriesForUser(userId: string): Promise<MyInquiryItem[]> {
  if (!userId) return [];
  const [listingRows, contactRows] = await Promise.all([
    db.listingInquiry.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        reference: true,
        message: true,
        status: true,
        createdAt: true,
        listing: { select: { title: true, slug: true } },
      },
    }),
    db.contactInquiry.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, reference: true, subject: true, message: true, status: true, createdAt: true },
    }),
  ]);

  const items: MyInquiryItem[] = [
    ...listingRows.map((r) => ({
      type: "listing" as const,
      id: r.id,
      reference: r.reference,
      subject: r.listing.title,
      message: r.message,
      status: r.status,
      createdAt: r.createdAt,
      href: `/buy-sell/${r.listing.slug}`,
    })),
    ...contactRows.map((r) => ({
      type: "contact" as const,
      id: r.id,
      reference: r.reference,
      subject: r.subject,
      message: r.message,
      status: r.status,
      createdAt: r.createdAt,
      href: null,
    })),
  ];

  items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return items;
}
