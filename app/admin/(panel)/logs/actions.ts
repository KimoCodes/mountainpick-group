"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { withAdminActionLog } from "@/lib/admin-action-log";
import { db } from "@/lib/db";

export type DeleteLogRangeState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

function parseDate(value: string, endOfDay: boolean): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

export async function deleteLogRange(
  _previous: DeleteLogRangeState,
  form: FormData,
): Promise<DeleteLogRangeState> {
  return withAdminActionLog("deleteLogRange", async () => {
    await requireAdmin();

    const startValue = String(form.get("startDate") ?? "");
    const endValue = String(form.get("endDate") ?? "");
    const start = parseDate(startValue, false);
    const end = parseDate(endValue, true);

    if (!start || !end) {
      return { status: "error", message: "Choose valid start and end dates." };
    }
    if (start > end) {
      return { status: "error", message: "The start date must be on or before the end date." };
    }

    const result = await db.adminActionLog.deleteMany({
      where: { createdAt: { gte: start, lte: end } },
    });
    revalidatePath("/admin/logs");

    return {
      status: "success",
      message: `Deleted ${result.count} admin action log${result.count === 1 ? "" : "s"} from ${startValue} through ${endValue}.`,
    };
  });
}
