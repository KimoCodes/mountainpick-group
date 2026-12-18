"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { enqueueEmail, renderEmail } from "@/lib/email";
import { createNotification } from "@/lib/notifications";
import { rateLimit } from "@/lib/rate-limit";
import { resolveAdminRecipients } from "@/lib/admin-messages";
import { siteConfig } from "@/lib/site-config";
import {
  ADMIN_MESSAGE_LIMITS,
  validateAdminMessageForm,
  type AdminMessageFormValues,
} from "@/lib/admin-messaging-validation";

export type AdminMessagePreviewState =
  | {
      status: "preview";
      subject: string;
      body: string;
      channel: AdminMessageFormValues["channel"];
      audience: AdminMessageFormValues["audience"];
      recipientIds: string[];
      isMarketing: boolean;
      recipientCount: number;
      recipients: { id: string; name: string; email: string }[];
    }
  | {
      status: "error";
      message: string;
      fieldErrors?: Record<string, string>;
      values?: Partial<AdminMessageFormValues>;
    };

export type AdminMessageSendState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string; recipientCount: number };

async function resolveRecipients(
  data: AdminMessageFormValues,
): Promise<{ ok: true; recipients: Awaited<ReturnType<typeof resolveAdminRecipients>> } | { ok: false; error: string }> {
  const recipients = await resolveAdminRecipients(data.audience, data.recipientIds);
  if (data.audience === "ONE" && recipients.length !== 1) {
    return { ok: false, error: "That recipient is no longer available." };
  }
  if (data.audience === "SELECTED" && recipients.length !== data.recipientIds.length) {
    return { ok: false, error: "One or more selected recipients are no longer available." };
  }
  if (data.audience === "ALL" && recipients.length === 0) {
    return { ok: false, error: "There are no users to message." };
  }
  return { ok: true, recipients };
}

export async function previewAdminMessage(form: FormData): Promise<AdminMessagePreviewState> {
  return withAdminActionLog("previewAdminMessage", async () => {
  await requireAdmin();

  const result = validateAdminMessageForm(form);
  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      fieldErrors: result.fieldErrors,
      values: result.values,
    };
  }

  const resolved = await resolveRecipients(result.data);
  if (!resolved.ok) return { status: "error", message: resolved.error };

  return {
    status: "preview",
    subject: result.data.subject,
    body: result.data.body,
    channel: result.data.channel,
    audience: result.data.audience,
    recipientIds: result.data.recipientIds,
    isMarketing: result.data.isMarketing,
    recipientCount: resolved.recipients.length,
    recipients: resolved.recipients.map((recipient) => ({
      id: recipient.id,
      name: recipient.name,
      email: recipient.email,
    })),
  };

  });
}

async function marketingPreference(userId: string): Promise<
  { optedOut: true } | { optedOut: false; unsubscribeUrl: string }
> {
  const preference = await db.emailPreference.upsert({
    where: { userId },
    create: {
      userId,
      unsubscribeToken: randomBytes(32).toString("hex"),
    },
    update: {},
    select: { unsubscribeToken: true, marketingOptedOutAt: true },
  });
  if (preference.marketingOptedOutAt) return { optedOut: true };
  const base = (process.env.BETTER_AUTH_URL || siteConfig.url).replace(/\/+$/, "");
  return {
    optedOut: false,
    unsubscribeUrl: `${base}/api/email/unsubscribe?token=${encodeURIComponent(preference.unsubscribeToken)}`,
  };
}

async function sendToRecipient(
  recipient: Awaited<ReturnType<typeof resolveAdminRecipients>>[number],
  options: {
    messageId: string;
    subject: string;
    body: string;
    channel: AdminMessageFormValues["channel"];
    isMarketing: boolean;
    senderEmail: string;
  },
): Promise<void> {
  const recipientRow = await db.adminMessageRecipient.create({
    data: {
      messageId: options.messageId,
      recipientType: "USER",
      recipientId: recipient.id,
      recipientUserId: recipient.id,
      recipientName: recipient.name,
      recipientEmail: recipient.email,
      inAppStatus: options.channel === "IN_APP" || options.channel === "BOTH" ? "PENDING" : "NOT_APPLICABLE",
      emailStatus: options.channel === "EMAIL" || options.channel === "BOTH" ? "PENDING" : "NOT_APPLICABLE",
    },
  });

  if (options.channel === "IN_APP" || options.channel === "BOTH") {
    try {
      const notification = await createNotification({
        userId: recipient.id,
        type: "message",
        title: options.subject,
        body: options.body,
        href: "/dashboard/notifications",
      });
      if (!notification) throw new Error("Notification was not created");
      await db.adminMessageRecipient.update({
        where: { id: recipientRow.id },
        data: { inAppStatus: "SENT", notificationId: notification.id },
      });
    } catch {
      console.error("admin-messages: in-app delivery failed", { recipientId: recipient.id });
      await db.adminMessageRecipient.update({
        where: { id: recipientRow.id },
        data: { inAppStatus: "FAILED", inAppError: "In-app delivery failed" },
      });
    }
  }

  if (options.channel === "EMAIL" || options.channel === "BOTH") {
    let unsubscribeUrl: string | undefined;
    if (options.isMarketing) {
      try {
        const preference = await marketingPreference(recipient.id);
        if (preference.optedOut) {
          await db.adminMessageRecipient.update({
            where: { id: recipientRow.id },
            data: { emailStatus: "NOT_APPLICABLE", emailError: "Recipient unsubscribed" },
          });
          return;
        }
        unsubscribeUrl = preference.unsubscribeUrl;
      } catch {
        console.error("admin-messages: unsubscribe preference failed", { recipientId: recipient.id });
        await db.adminMessageRecipient.update({
          where: { id: recipientRow.id },
          data: { emailStatus: "FAILED", emailError: "Unsubscribe preference failed" },
        });
        return;
      }
    }

    const email = renderEmail({
      eyebrow: "Message from Tensorafrica",
      title: options.subject,
      intro: `Hello ${recipient.name},`,
      messageLabel: "Message",
      message: options.body,
      unsubscribeUrl,
    });
    const deliveryId = await enqueueEmail({
      to: recipient.email,
      subject: `[Tensorafrica] ${options.subject}`.slice(0, 200),
      text: email.text,
      html: email.html,
      replyTo: options.senderEmail,
      eventType: "admin_message",
      sourceId: options.messageId,
      adminMessageRecipientId: recipientRow.id,
    });
    if (!deliveryId) {
      await db.adminMessageRecipient.update({
        where: { id: recipientRow.id },
        data: { emailStatus: "FAILED", emailError: "Email could not be queued" },
      });
    }
  }
}

export async function sendAdminMessage(form: FormData): Promise<AdminMessageSendState> {
  return withAdminActionLog("sendAdminMessage", async () => {
  const session = await requireAdmin();
  const limit = rateLimit(`admin-message:${session.user.id}`, 20, 15 * 60 * 1000);
  if (!limit.ok) {
    return { status: "error", message: "Too many admin messages. Please wait before sending another." };
  }

  const result = validateAdminMessageForm(form);
  if (!result.ok) return { status: "error", message: result.error };

  const resolved = await resolveRecipients(result.data);
  if (!resolved.ok) return { status: "error", message: resolved.error };
  const recipientCount = resolved.recipients.length;
  if (
    recipientCount >= ADMIN_MESSAGE_LIMITS.manyRecipientThreshold &&
    (!result.data.confirmed || form.get("confirmedRecipientCount") !== String(recipientCount))
  ) {
    return {
      status: "error",
      message: "Confirm the exact recipient count before sending to many users.",
    };
  }

  let messageId = "";
  try {
    const message = await db.adminMessage.create({
      data: {
        senderId: session.user.id,
        senderName: session.user.name,
        subject: result.data.subject,
        body: result.data.body,
        channel: result.data.channel,
        audience: result.data.audience,
        isMarketing: result.data.isMarketing,
        recipientCount,
      },
      select: { id: true },
    });
    messageId = message.id;
  } catch {
    console.error("admin-messages: message history write failed");
    return { status: "error", message: "The message could not be recorded. Please try again." };
  }

  for (const recipient of resolved.recipients) {
    await sendToRecipient(recipient, {
      messageId,
      subject: result.data.subject,
      body: result.data.body,
      channel: result.data.channel,
      isMarketing: result.data.isMarketing,
      senderEmail: session.user.email,
    });
  }

  revalidatePath("/admin/messages");
  return {
    status: "success",
    message: `Message sent to ${recipientCount} recipient${recipientCount === 1 ? "" : "s"}.`,
    recipientCount,
  };

  });
}
