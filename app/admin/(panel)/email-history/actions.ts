"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { withAdminActionLog } from "@/lib/admin-action-log";
import { resendEmailDelivery } from "@/lib/email";

export type ResendEmailState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export async function resendFailedEmail(
  _previous: ResendEmailState,
  form: FormData,
): Promise<ResendEmailState> {
  return withAdminActionLog("resendFailedEmail", async () => {
    await requireAdmin();
    const id = String(form.get("id") ?? "").trim();
    if (!id) return { status: "error", message: "This email is no longer available." };

    const resent = await resendEmailDelivery(id);
    revalidatePath("/admin/email-history");
    if (!resent) {
      return {
        status: "error",
        message: "This email cannot be resent because it is not failed or bounced.",
      };
    }
    return { status: "success", message: "The email was queued for delivery again." };
  });
}
