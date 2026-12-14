"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/admin-auth";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/notifications";

/** Marks one notification read (bell dropdown item click). */
export async function markRead(form: FormData): Promise<void> {
  const session = await requireUser();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  await markNotificationRead(session.user.id, id);
  revalidatePath("/dashboard/notifications");
}

/** Marks the whole inbox read (bell "mark all read"). */
export async function markAllRead(): Promise<void> {
  const session = await requireUser();
  await markAllNotificationsRead(session.user.id);
  revalidatePath("/dashboard/notifications");
}
