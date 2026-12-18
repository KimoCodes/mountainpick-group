import { db } from "@/lib/db";
import type { AdminMessageAudience } from "@/lib/admin-messaging-validation";

export type AdminMessagingUser = {
  id: string;
  name: string;
  email: string;
  role: string | null;
};

export type AdminMessageRecipient = {
  id: string;
  name: string;
  email: string;
};

export async function listUsersForAdminMessaging(): Promise<AdminMessagingUser[]> {
  return db.user.findMany({
    orderBy: [{ name: "asc" }, { email: "asc" }],
    select: { id: true, name: true, email: true, role: true },
  });
}

export async function resolveAdminRecipients(
  audience: AdminMessageAudience,
  recipientIds: string[],
): Promise<AdminMessageRecipient[]> {
  if (audience === "ALL") {
    return db.user.findMany({
      orderBy: [{ name: "asc" }, { email: "asc" }],
      select: { id: true, name: true, email: true },
    });
  }

  const ids = [...new Set(recipientIds)].filter(Boolean);
  if (ids.length === 0) return [];
  const rows = await db.user.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, email: true },
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.map((id) => byId.get(id)).filter((row): row is AdminMessageRecipient => Boolean(row));
}

export async function listAdminMessages(limit = 50) {
  return db.adminMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      senderName: true,
      subject: true,
      body: true,
      channel: true,
      audience: true,
      isMarketing: true,
      recipientCount: true,
      createdAt: true,
      recipients: {
        orderBy: [{ recipientName: "asc" }, { recipientEmail: "asc" }],
        select: {
          id: true,
          recipientType: true,
          recipientName: true,
          recipientEmail: true,
          inAppStatus: true,
          emailStatus: true,
          inAppError: true,
          emailError: true,
          createdAt: true,
        },
      },
    },
  });
}
