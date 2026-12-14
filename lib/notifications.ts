import { db } from "@/lib/db";

/**
 * In-app notifications (Phase 0 foundation). Email stays best-effort outbound;
 * these are the stored, per-user inbox rows behind the header bell and
 * /dashboard/notifications. Later phases (requests, replies, collaboration)
 * call createNotification() from their server actions.
 */

export type NotificationInput = {
  userId: string;
  type?: string;
  title: string;
  body?: string | null;
  href?: string | null;
};

/** Stores a notification. Returns the created row (or null when userId is empty). */
export async function createNotification(input: NotificationInput) {
  if (!input.userId) return null;
  return db.notification.create({
    data: {
      userId: input.userId,
      type: input.type ?? "system",
      title: input.title,
      body: input.body ?? null,
      href: input.href ?? null,
    },
  });
}

/** Most recent notifications for a user, newest first. */
export async function listNotifications(userId: string, limit = 30) {
  if (!userId) return [];
  return db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, type: true, title: true, body: true, href: true, read: true, createdAt: true },
  });
}

/** Unread count for the bell badge. */
export async function countUnreadNotifications(userId: string): Promise<number> {
  if (!userId) return 0;
  return db.notification.count({ where: { userId, read: false } });
}

/** Marks one notification as read. No-op when it belongs to another user. */
export async function markNotificationRead(userId: string, id: string): Promise<void> {
  await db.notification.updateMany({ where: { id, userId }, data: { read: true } });
}

/** Marks every notification for a user as read. */
export async function markAllNotificationsRead(userId: string): Promise<void> {
  if (!userId) return;
  await db.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
}
