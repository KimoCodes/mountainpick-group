// Data access for the custom development line: service requests, proposals,
// engagements, milestones, invoices, documents and the message thread.
import { db } from "@/lib/db";
import { STAFF_ROLES } from "@/lib/roles";
import { createNotification } from "@/lib/notifications";
import type { ServiceRequestStatus, RequestFilters } from "@/lib/service-request-validation";
import type { ProposalStatus } from "@/lib/proposal-validation";
import type { EngagementStatus, MilestoneStatus, InvoiceStatus } from "@/lib/engagement-validation";

// ---------------------------------------------------------------------------
// List shapes
// ---------------------------------------------------------------------------

/** Prisma Decimal is passed straight to formatPrice(), which accepts anything stringifiable. */
export type AmountLike = { toString(): string };

export type RequestListItem = {
  id: string;
  reference: string;
  title: string;
  category: string;
  status: ServiceRequestStatus;
  source: string;
  createdAt: Date;
  updatedAt: Date;
  /** Most recent proposal, when any exists. */
  proposal: { status: ProposalStatus; amount: AmountLike; currency: string; createdAt: Date } | null;
  engagement: { id: string; status: EngagementStatus; total: number; completed: number } | null;
  /** Staff messages the client has not read yet. */
  unreadFromStaff: number;
};

export async function listRequestsForUser(userId: string): Promise<RequestListItem[]> {
  if (!userId) return [];
  const rows = await db.serviceRequest.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      reference: true,
      title: true,
      category: true,
      status: true,
      source: true,
      createdAt: true,
      updatedAt: true,
      proposals: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { status: true, amount: true, currency: true, createdAt: true },
      },
      engagement: {
        select: {
          id: true,
          status: true,
          milestones: { select: { status: true } },
        },
      },
      _count: {
        select: { messages: { where: { fromStaff: true, clientReadAt: null } } },
      },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    reference: r.reference,
    title: r.title,
    category: r.category,
    status: r.status,
    source: r.source,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    proposal: r.proposals[0] ?? null,
    engagement: r.engagement
      ? {
          id: r.engagement.id,
          status: r.engagement.status,
          total: r.engagement.milestones.length,
          completed: r.engagement.milestones.filter((m) => m.status === "COMPLETED").length,
        }
      : null,
    unreadFromStaff: r._count.messages,
  }));
}

export type RequestMessageView = {
  id: string;
  body: string;
  fromStaff: boolean;
  createdAt: Date;
  senderName: string | null;
};

export type ProposalView = {
  id: string;
  summary: string;
  amount: AmountLike;
  currency: string;
  validUntil: Date | null;
  notes: string | null;
  status: ProposalStatus;
  createdAt: Date;
  respondedAt: Date | null;
  createdByName: string | null;
};

export type MilestoneView = {
  id: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  status: MilestoneStatus;
  sortOrder: number;
  completedAt: Date | null;
};

export type InvoiceView = {
  id: string;
  number: string;
  amount: AmountLike;
  currency: string;
  status: InvoiceStatus;
  description: string | null;
  issuedAt: Date;
  dueAt: Date | null;
  paidAt: Date | null;
};

export type DocumentView = {
  id: string;
  title: string;
  url: string;
  fileType: string | null;
  createdAt: Date;
};

export type EngagementView = {
  id: string;
  title: string;
  status: EngagementStatus;
  startedAt: Date;
  completedAt: Date | null;
  milestones: MilestoneView[];
  invoices: InvoiceView[];
  documents: DocumentView[];
};

export type RequestDetail = {
  id: string;
  reference: string;
  name: string;
  email: string;
  organisation: string | null;
  phone: string | null;
  title: string;
  category: string;
  description: string;
  budget: string | null;
  timeline: string | null;
  status: ServiceRequestStatus;
  source: string;
  createdAt: Date;
  updatedAt: Date;
  proposals: ProposalView[];
  engagement: EngagementView | null;
  messages: RequestMessageView[];
  /** Staff messages the viewer has not read yet (client side). */
  unreadFromStaff: number;
};

const REQUEST_DETAIL_SELECT = {
  id: true,
  reference: true,
  name: true,
  email: true,
  organisation: true,
  phone: true,
  title: true,
  category: true,
  description: true,
  budget: true,
  timeline: true,
  status: true,
  source: true,
  createdAt: true,
  updatedAt: true,
  proposals: {
    orderBy: { createdAt: "desc" as const },
    select: {
      id: true,
      summary: true,
      amount: true,
      currency: true,
      validUntil: true,
      notes: true,
      status: true,
      createdAt: true,
      respondedAt: true,
      createdBy: { select: { name: true } },
    },
  },
  engagement: {
    select: {
      id: true,
      title: true,
      status: true,
      startedAt: true,
      completedAt: true,
      milestones: {
        orderBy: { sortOrder: "asc" as const },
        select: {
          id: true,
          title: true,
          description: true,
          dueDate: true,
          status: true,
          sortOrder: true,
          completedAt: true,
        },
      },
      invoices: {
        orderBy: { issuedAt: "desc" as const },
        select: {
          id: true,
          number: true,
          amount: true,
          currency: true,
          status: true,
          description: true,
          issuedAt: true,
          dueAt: true,
          paidAt: true,
        },
      },
      documents: {
        orderBy: { createdAt: "desc" as const },
        select: { id: true, title: true, url: true, fileType: true, createdAt: true },
      },
    },
  },
  messages: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      body: true,
      fromStaff: true,
      createdAt: true,
      sender: { select: { name: true } },
    },
  },
  _count: { select: { messages: { where: { fromStaff: true, clientReadAt: null } } } },
} as const;

function mapDetail(r: RawRequestDetail): RequestDetail {
  return {
    id: r.id,
    reference: r.reference,
    name: r.name,
    email: r.email,
    organisation: r.organisation,
    phone: r.phone,
    title: r.title,
    category: r.category,
    description: r.description,
    budget: r.budget,
    timeline: r.timeline,
    status: r.status,
    source: r.source,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    proposals: r.proposals.map((p) => ({
      id: p.id,
      summary: p.summary,
      amount: p.amount,
      currency: p.currency,
      validUntil: p.validUntil,
      notes: p.notes,
      status: p.status,
      createdAt: p.createdAt,
      respondedAt: p.respondedAt,
      createdByName: p.createdBy?.name ?? null,
    })),
    engagement: r.engagement
      ? {
          id: r.engagement.id,
          title: r.engagement.title,
          status: r.engagement.status,
          startedAt: r.engagement.startedAt,
          completedAt: r.engagement.completedAt,
          milestones: r.engagement.milestones,
          invoices: r.engagement.invoices,
          documents: r.engagement.documents,
        }
      : null,
    messages: r.messages.map((m) => ({
      id: m.id,
      body: m.body,
      fromStaff: m.fromStaff,
      createdAt: m.createdAt,
      senderName: m.sender?.name ?? null,
    })),
    unreadFromStaff: r._count.messages,
  };
}

/** Full request detail for its owner. Returns null when it does not belong to userId. */
async function findRequestDetail(where: { id: string; userId?: string }) {
  return db.serviceRequest.findFirst({ where, select: REQUEST_DETAIL_SELECT });
}

type RawRequestDetail = NonNullable<Awaited<ReturnType<typeof findRequestDetail>>>;

export async function getRequestForUser(userId: string, id: string): Promise<RequestDetail | null> {
  if (!userId || !id) return null;
  const row = await findRequestDetail({ id, userId });
  return row ? mapDetail(row) : null;
}

/** Full request detail for the admin panel (404 handled by the page). */
export async function getAdminRequest(id: string): Promise<RequestDetail | null> {
  if (!id) return null;
  const row = await findRequestDetail({ id });
  return row ? mapDetail(row) : null;
}

// ---------------------------------------------------------------------------
// Admin list
// ---------------------------------------------------------------------------

export type AdminRequestListItem = RequestListItem & {
  name: string;
  email: string;
  /** Staff messages not yet read by staff. */
  unreadFromClient: number;
};

export async function listAdminRequests(filters: RequestFilters, limit = 200): Promise<AdminRequestListItem[]> {
  const q = filters.q.trim();
  const rows = await db.serviceRequest.findMany({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { reference: { contains: q, mode: "insensitive" } },
              { organisation: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      reference: true,
      title: true,
      category: true,
      status: true,
      source: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
      proposals: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { status: true, amount: true, currency: true, createdAt: true },
      },
      engagement: { select: { id: true, status: true, milestones: { select: { status: true } } } },
      _count: {
        select: { messages: { where: { fromStaff: false, staffReadAt: null } } },
      },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    reference: r.reference,
    title: r.title,
    category: r.category,
    status: r.status,
    source: r.source,
    name: r.name,
    email: r.email,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    proposal: r.proposals[0] ?? null,
    engagement: r.engagement
      ? {
          id: r.engagement.id,
          status: r.engagement.status,
          total: r.engagement.milestones.length,
          completed: r.engagement.milestones.filter((m) => m.status === "COMPLETED").length,
        }
      : null,
    unreadFromStaff: 0,
    unreadFromClient: r._count.messages,
  }));
}

export type AdminRequestStats = {
  total: number;
  submitted: number;
  inReview: number;
  proposed: number;
  activeEngagements: number;
};

export async function getAdminRequestStats(): Promise<AdminRequestStats> {
  const [total, submitted, inReview, proposed, activeEngagements] = await Promise.all([
    db.serviceRequest.count(),
    db.serviceRequest.count({ where: { status: "SUBMITTED" } }),
    db.serviceRequest.count({ where: { status: "IN_REVIEW" } }),
    db.serviceRequest.count({ where: { status: "PROPOSED" } }),
    db.engagement.count({ where: { status: "ACTIVE" } }),
  ]);
  return { total, submitted, inReview, proposed, activeEngagements };
}

/** Admin nav badge: new requests plus client messages staff have not read. */
export async function countRequestAttention(): Promise<number> {
  const [submitted, unreadMessages] = await Promise.all([
    db.serviceRequest.count({ where: { status: "SUBMITTED" } }),
    db.requestMessage.count({ where: { fromStaff: false, staffReadAt: null } }),
  ]);
  return submitted + unreadMessages;
}

// ---------------------------------------------------------------------------
// Message read markers
// ---------------------------------------------------------------------------

/** Marks the viewer's side of the thread as read (idempotent). */
export async function markMessagesRead(requestId: string, side: "client" | "staff"): Promise<void> {
  if (!requestId) return;
  if (side === "client") {
    await db.requestMessage.updateMany({
      where: { requestId, fromStaff: true, clientReadAt: null },
      data: { clientReadAt: new Date() },
    });
  } else {
    await db.requestMessage.updateMany({
      where: { requestId, fromStaff: false, staffReadAt: null },
      data: { staffReadAt: new Date() },
    });
  }
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

/** Ids of every staff/admin user — used to fan out operational notifications. */
export async function listStaffIds(): Promise<string[]> {
  const rows = await db.user.findMany({
    where: { role: { in: [...STAFF_ROLES] } },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

export type StaffNotice = {
  type: string;
  title: string;
  body?: string;
  href?: string;
};

/** Stores the same notification for every staff member (best-effort fan-out). */
export async function notifyStaffMembers(notice: StaffNotice): Promise<void> {
  try {
    const ids = await listStaffIds();
    await Promise.all(
      ids.map((userId) =>
        createNotification({ userId, type: notice.type, title: notice.title, body: notice.body ?? null, href: notice.href ?? null }),
      ),
    );
  } catch (err) {
    console.warn("service-requests: staff notification fan-out failed", err);
  }
}

/** Notifies the requesting user when they have an account (public submissions have none). */
export async function notifyRequestOwner(
  request: { userId: string | null },
  notice: StaffNotice,
): Promise<void> {
  if (!request.userId) return;
  try {
    await createNotification({
      userId: request.userId,
      type: notice.type,
      title: notice.title,
      body: notice.body ?? null,
      href: notice.href ?? null,
    });
  } catch (err) {
    console.warn("service-requests: owner notification failed", err);
  }
}

// ---------------------------------------------------------------------------
// Invoice numbering
// ---------------------------------------------------------------------------

/** Next sequential invoice number for the current year, e.g. "INV-2026-0001". */
export async function nextInvoiceNumber(now = new Date()): Promise<string> {
  const year = now.getFullYear();
  const prefix = `INV-${year}-`;
  const last = await db.invoice.findFirst({
    where: { number: { startsWith: prefix } },
    orderBy: { number: "desc" },
    select: { number: true },
  });
  const seq = last ? Number(last.number.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(seq).padStart(4, "0")}`;
}
