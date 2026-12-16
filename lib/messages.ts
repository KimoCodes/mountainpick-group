/**
 * Messaging data access (Phase 4): direct messages between developers and
 * per-project group threads.
 */
import { db } from "@/lib/db";

export type DirectThreadItem = {
  partner: { id: string; name: string };
  lastBody: string;
  lastAt: Date;
  unread: number;
};

/**
 * One row per conversation partner, newest activity first. `unread` counts
 * messages the signed-in user has received but not opened.
 */
export async function listDirectThreads(userId: string): Promise<DirectThreadItem[]> {
  if (!userId) return [];
  const rows = await db.directMessage.findMany({
    where: { OR: [{ senderId: userId }, { recipientId: userId }] },
    orderBy: { createdAt: "desc" },
    take: 300,
    select: {
      body: true,
      createdAt: true,
      readAt: true,
      senderId: true,
      recipientId: true,
      sender: { select: { id: true, name: true } },
      recipient: { select: { id: true, name: true } },
    },
  });

  const threads = new Map<string, DirectThreadItem>();
  for (const row of rows) {
    const partner = row.senderId === userId ? row.recipient : row.sender;
    if (partner.id === userId) continue;
    if (!threads.has(partner.id)) {
      threads.set(partner.id, {
        partner,
        lastBody: row.body,
        lastAt: row.createdAt,
        unread: 0,
      });
    }
    if (row.recipientId === userId && !row.readAt) {
      threads.get(partner.id)!.unread++;
    }
  }
  return [...threads.values()].sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime());
}

/** Full 1:1 history between the two users, oldest first. */
export async function listDirectMessages(
  userId: string,
  partnerId: string,
): Promise<
  { id: string; body: string; createdAt: Date; senderId: string; readAt: Date | null }[]
> {
  if (!userId || !partnerId) return [];
  return db.directMessage.findMany({
    where: {
      OR: [
        { senderId: userId, recipientId: partnerId },
        { senderId: partnerId, recipientId: userId },
      ],
    },
    orderBy: { createdAt: "asc" },
    take: 300,
    select: { id: true, body: true, createdAt: true, senderId: true, readAt: true },
  });
}

/** Clears the recipient's unread flag for a thread (idempotent). */
export async function markDirectThreadRead(userId: string, partnerId: string): Promise<void> {
  if (!userId || !partnerId) return;
  await db.directMessage.updateMany({
    where: { senderId: partnerId, recipientId: userId, readAt: null },
    data: { readAt: new Date() },
  });
}

/** Unread DM count for badges. */
export async function countUnreadDirect(userId: string): Promise<number> {
  if (!userId) return 0;
  return db.directMessage.count({ where: { recipientId: userId, readAt: null } });
}

export type ProjectMessageItem = {
  id: string;
  body: string;
  createdAt: Date;
  sender: { id: string; name: string };
};

/** Group thread for a collaboration project, oldest first. */
export async function listProjectMessages(projectId: string): Promise<ProjectMessageItem[]> {
  if (!projectId) return [];
  return db.projectMessage.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
    take: 300,
    select: {
      id: true,
      body: true,
      createdAt: true,
      sender: { select: { id: true, name: true } },
    },
  });
}
