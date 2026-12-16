// Data access for product orders: the buyer's order history and the
// staff-facing inbox with fulfilment (license key + download).
import { db } from "@/lib/db";
import type { OrderStatus, OrderFilters } from "@/lib/order-validation";

/** Prisma Decimal is passed straight to formatPrice(). */
export type AmountLike = { toString(): string };

export type OrderListItem = {
  id: string;
  reference: string;
  status: OrderStatus;
  amount: AmountLike;
  currency: string;
  tierName: string | null;
  createdAt: Date;
  fulfilledAt: Date | null;
  listing: { title: string; slug: string; coverImage: string | null };
  /** True once there is something to download (fulfilled with a file). */
  hasDownload: boolean;
  hasLicense: boolean;
};

const LIST_SELECT = { title: true, slug: true, coverImage: true } as const;

/** Orders placed by a signed-in buyer, newest first. */
export async function listOrdersForUser(userId: string): Promise<OrderListItem[]> {
  if (!userId) return [];
  const rows = await db.order.findMany({
    where: { buyerId: userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      reference: true,
      status: true,
      amount: true,
      currency: true,
      tierName: true,
      createdAt: true,
      fulfilledAt: true,
      licenseKey: true,
      downloadUrl: true,
      listing: { select: LIST_SELECT },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    reference: r.reference,
    status: r.status,
    amount: r.amount,
    currency: r.currency,
    tierName: r.tierName,
    createdAt: r.createdAt,
    fulfilledAt: r.fulfilledAt,
    listing: r.listing,
    hasDownload: r.status === "FULFILLED" && Boolean(r.downloadUrl),
    hasLicense: r.status === "FULFILLED" && Boolean(r.licenseKey),
  }));
}

export type OrderDetail = {
  id: string;
  reference: string;
  status: OrderStatus;
  amount: AmountLike;
  currency: string;
  tierName: string | null;
  buyerName: string;
  buyerEmail: string;
  staffNote: string | null;
  licenseKey: string | null;
  downloadUrl: string | null;
  fulfilledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  listing: {
    id: string;
    title: string;
    slug: string;
    coverImage: string | null;
    demoUrl: string | null;
    version: string | null;
    licenseTerms: string | null;
  };
  /** Support tickets raised against this order. */
  tickets: { id: string; reference: string; subject: string; status: string; createdAt: Date }[];
};

const DETAIL_SELECT = {
  id: true,
  reference: true,
  status: true,
  amount: true,
  currency: true,
  tierName: true,
  buyerName: true,
  buyerEmail: true,
  staffNote: true,
  licenseKey: true,
  downloadUrl: true,
  fulfilledAt: true,
  createdAt: true,
  updatedAt: true,
  listing: { select: { id: true, title: true, slug: true, coverImage: true, demoUrl: true, version: true, licenseTerms: true } },
  tickets: { orderBy: { createdAt: "desc" as const }, select: { id: true, reference: true, subject: true, status: true, createdAt: true } },
} as const;

/** One order, scoped to the buyer who owns it (null when not theirs). */
export async function getOrderForUser(userId: string, id: string): Promise<OrderDetail | null> {
  if (!userId || !id) return null;
  const row = await db.order.findFirst({ where: { id, buyerId: userId }, select: DETAIL_SELECT });
  return row;
}

export async function getAdminOrder(id: string): Promise<OrderDetail | null> {
  if (!id) return null;
  return db.order.findFirst({ where: { id }, select: DETAIL_SELECT });
}

export type AdminOrderListItem = OrderListItem & {
  buyerName: string;
  buyerEmail: string;
  ticketCount: number;
};

export async function listAdminOrders(filters: OrderFilters, limit = 200): Promise<AdminOrderListItem[]> {
  const rows = await db.order.findMany({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.q
        ? {
            OR: [
              { reference: { contains: filters.q, mode: "insensitive" } },
              { buyerName: { contains: filters.q, mode: "insensitive" } },
              { buyerEmail: { contains: filters.q, mode: "insensitive" } },
              { listing: { title: { contains: filters.q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: limit,
    select: {
      id: true,
      reference: true,
      status: true,
      amount: true,
      currency: true,
      tierName: true,
      buyerName: true,
      buyerEmail: true,
      createdAt: true,
      fulfilledAt: true,
      licenseKey: true,
      downloadUrl: true,
      listing: { select: LIST_SELECT },
      _count: { select: { tickets: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    reference: r.reference,
    status: r.status,
    amount: r.amount,
    currency: r.currency,
    tierName: r.tierName,
    buyerName: r.buyerName,
    buyerEmail: r.buyerEmail,
    createdAt: r.createdAt,
    fulfilledAt: r.fulfilledAt,
    listing: r.listing,
    hasDownload: r.status === "FULFILLED" && Boolean(r.downloadUrl),
    hasLicense: r.status === "FULFILLED" && Boolean(r.licenseKey),
    ticketCount: r._count.tickets,
  }));
}

export type AdminOrderStats = {
  total: number;
  pending: number;
  fulfilled: number;
  cancelled: number;
  recent: AdminOrderListItem[];
};

export async function getAdminOrderStats(): Promise<AdminOrderStats> {
  const [total, pending, fulfilled, cancelled] = await Promise.all([
    db.order.count(),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count({ where: { status: "FULFILLED" } }),
    db.order.count({ where: { status: "CANCELLED" } }),
  ]);
  const recent = await listAdminOrders({ status: null, q: "" }, 5);
  return { total, pending, fulfilled, cancelled, recent };
}

/** Orders still awaiting staff fulfilment — drives the admin nav badge. */
export async function countOrderAttention(): Promise<number> {
  return db.order.count({ where: { status: "PENDING" } });
}
