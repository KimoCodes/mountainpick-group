// Data access for buyer support tickets: threads raised against orders or
// products, with staff replies and read tracking on both sides.
import { db } from "@/lib/db";
import type { SupportStatus, SupportFilters } from "@/lib/support-validation";

export type TicketListItem = {
  id: string;
  reference: string;
  subject: string;
  status: SupportStatus;
  createdAt: Date;
  updatedAt: Date;
  /** Context: at least one of these is set. */
  orderReference: string | null;
  listingTitle: string | null;
  /** Staff replies the buyer has not read yet. */
  unreadFromStaff: number;
  /** Buyer replies staff has not read yet. */
  unreadFromBuyer: number;
};

const CONTEXT_SELECT = {
  order: { select: { reference: true } },
  listing: { select: { title: true } },
} as const;

const LATEST_MESSAGE_SELECT = {
  orderBy: { createdAt: "desc" as const },
  take: 1,
  select: { fromStaff: true, createdAt: true },
} as const;

/** True when the newest message is from the other side and newer than this side's last read. */
function isUnread(
  latest: { fromStaff: boolean; createdAt: Date } | null,
  lastReadAt: Date | null,
  side: "buyer" | "staff",
): number {
  if (!latest) return 0;
  const fromOtherSide = side === "buyer" ? latest.fromStaff : !latest.fromStaff;
  if (!fromOtherSide) return 0;
  return lastReadAt === null || lastReadAt < latest.createdAt ? 1 : 0;
}

/** Tickets raised by a signed-in buyer, most recently updated first. */
export async function listTicketsForUser(userId: string): Promise<TicketListItem[]> {
  if (!userId) return [];
  const rows = await db.supportTicket.findMany({
    where: { buyerId: userId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      reference: true,
      subject: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      staffReadAt: true,
      buyerReadAt: true,
      ...CONTEXT_SELECT,
      messages: LATEST_MESSAGE_SELECT,
    },
  });

  return rows.map((r) => ({
    id: r.id,
    reference: r.reference,
    subject: r.subject,
    status: r.status,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    orderReference: r.order?.reference ?? null,
    listingTitle: r.listing?.title ?? null,
    unreadFromStaff: isUnread(r.messages[0] ?? null, r.buyerReadAt, "buyer"),
    unreadFromBuyer: 0,
  }));
}

export type TicketMessageView = {
  id: string;
  body: string;
  fromStaff: boolean;
  createdAt: Date;
  authorName: string | null;
};

export type TicketDetail = {
  id: string;
  reference: string;
  subject: string;
  status: SupportStatus;
  buyerName: string;
  buyerEmail: string;
  createdAt: Date;
  updatedAt: Date;
  staffReadAt: Date | null;
  buyerReadAt: Date | null;
  order: { id: string; reference: string; status: string } | null;
  listing: { id: string; title: string; slug: string } | null;
  messages: TicketMessageView[];
};

const DETAIL_SELECT = {
  id: true,
  reference: true,
  subject: true,
  status: true,
  buyerName: true,
  buyerEmail: true,
  createdAt: true,
  updatedAt: true,
  staffReadAt: true,
  buyerReadAt: true,
  order: { select: { id: true, reference: true, status: true } },
  listing: { select: { id: true, title: true, slug: true } },
  messages: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      body: true,
      fromStaff: true,
      createdAt: true,
      author: { select: { name: true } },
    },
  },
} as const;

type TicketRow = NonNullable<Awaited<ReturnType<typeof rawGetTicket>>>;

function mapDetail(row: TicketRow): TicketDetail {
  return {
    id: row.id,
    reference: row.reference,
    subject: row.subject,
    status: row.status,
    buyerName: row.buyerName,
    buyerEmail: row.buyerEmail,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    staffReadAt: row.staffReadAt,
    buyerReadAt: row.buyerReadAt,
    order: row.order,
    listing: row.listing,
    messages: row.messages.map((m) => ({ id: m.id, body: m.body, fromStaff: m.fromStaff, createdAt: m.createdAt, authorName: m.author?.name ?? null })),
  };
}

async function rawGetTicket(where: { id: string; buyerId?: string }) {
  return db.supportTicket.findFirst({ where, select: DETAIL_SELECT });
}

/** One ticket, scoped to the buyer who owns it (null when not theirs). */
export async function getTicketForUser(userId: string, id: string): Promise<TicketDetail | null> {
  if (!userId || !id) return null;
  const row = await rawGetTicket({ id, buyerId: userId });
  return row ? mapDetail(row) : null;
}

export async function getAdminTicket(id: string): Promise<TicketDetail | null> {
  if (!id) return null;
  const row = await rawGetTicket({ id });
  return row ? mapDetail(row) : null;
}

export type AdminTicketListItem = TicketListItem & {
  buyerName: string;
  buyerEmail: string;
  /** Staff has not read the latest buyer message yet. */
  needsStaffReply: boolean;
};

export async function listAdminTickets(filters: SupportFilters, limit = 200): Promise<AdminTicketListItem[]> {
  const rows = await db.supportTicket.findMany({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.q
        ? {
            OR: [
              { reference: { contains: filters.q, mode: "insensitive" } },
              { subject: { contains: filters.q, mode: "insensitive" } },
              { buyerName: { contains: filters.q, mode: "insensitive" } },
              { buyerEmail: { contains: filters.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    take: limit,
    select: {
      id: true,
      reference: true,
      subject: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      buyerName: true,
      buyerEmail: true,
      staffReadAt: true,
      buyerReadAt: true,
      ...CONTEXT_SELECT,
      messages: LATEST_MESSAGE_SELECT,
    },
  });

  return rows.map((r) => {
    const unreadFromStaff = isUnread(r.messages[0] ?? null, r.buyerReadAt, "buyer");
    const unreadFromBuyer = isUnread(r.messages[0] ?? null, r.staffReadAt, "staff");
    return {
      id: r.id,
      reference: r.reference,
      subject: r.subject,
      status: r.status,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      buyerName: r.buyerName,
      buyerEmail: r.buyerEmail,
      orderReference: r.order?.reference ?? null,
      listingTitle: r.listing?.title ?? null,
      unreadFromStaff,
      unreadFromBuyer,
      needsStaffReply: unreadFromBuyer === 1,
    };
  });
}

export type AdminTicketStats = {
  total: number;
  open: number;
  answered: number;
  closed: number;
  recent: AdminTicketListItem[];
};

export async function getAdminTicketStats(): Promise<AdminTicketStats> {
  const [total, open, answered, closed] = await Promise.all([
    db.supportTicket.count(),
    db.supportTicket.count({ where: { status: "OPEN" } }),
    db.supportTicket.count({ where: { status: "ANSWERED" } }),
    db.supportTicket.count({ where: { status: "CLOSED" } }),
  ]);
  const recent = await listAdminTickets({ status: null, q: "" }, 5);
  return { total, open, answered, closed, recent };
}

/** Tickets awaiting a staff reply — drives the admin nav badge. */
export async function countTicketAttention(): Promise<number> {
  return db.supportTicket.count({ where: { status: "OPEN" } });
}

/** Marks the thread read for one side (buyer or staff). */
export async function markTicketRead(ticketId: string, side: "buyer" | "staff"): Promise<void> {
  if (!ticketId) return;
  const data = side === "buyer" ? { buyerReadAt: new Date() } : { staffReadAt: new Date() };
  await db.supportTicket.updateMany({ where: { id: ticketId }, data });
}
