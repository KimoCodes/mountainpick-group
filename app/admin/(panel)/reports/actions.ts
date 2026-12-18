"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";

const STATUSES = ["OPEN", "RESOLVED", "DISMISSED"] as const;

/** Resolve or dismiss a report with an optional moderation note. */
export async function setReportStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setReportStatus", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  const resolution = String(form.get("resolution") ?? "").trim().slice(0, 2000);

  if (!id || !(STATUSES as readonly string[]).includes(status)) return;
  if (status === "OPEN") return;

  await db.report.update({
    where: { id },
    data: { status: status as "RESOLVED" | "DISMISSED", resolution: resolution || null },
  });

  revalidatePath("/admin/reports");
  revalidatePath(`/admin/reports/${id}`);

  });
}
