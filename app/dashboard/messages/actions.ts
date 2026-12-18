"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireUser } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { rateLimit } from "@/lib/rate-limit";
import { isBlockedBetween } from "@/lib/collaboration";
import { markDirectThreadRead } from "@/lib/messages";
import { validateChatMessageForm } from "@/lib/collab-validation";
import { sendCommunicationEmail } from "@/lib/email";

export type DirectMessageState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: { body?: string };
  values?: { body?: string };
};

/** Sends a direct message to another developer. */
export async function sendDirectMessage(_prev: DirectMessageState, form: FormData): Promise<DirectMessageState> {
  const session = await requireRole("developer");

  const limit = rateLimit(`dm:${session.user.id}`, 30, 60 * 1000);
  if (!limit.ok) {
    return { status: "error", message: "You are sending messages too quickly. Please wait a moment and try again." };
  }

  const recipientId = String(form.get("recipientId") ?? "");
  const recipient = await db.user.findUnique({
    where: { id: recipientId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!recipient || recipient.id === session.user.id) {
    return { status: "error", message: "That recipient is no longer available." };
  }
  if (recipient.role !== "developer") {
    return { status: "error", message: "Direct messages are between developers." };
  }
  if (await isBlockedBetween(session.user.id, recipientId)) {
    return { status: "error", message: "You cannot message this person." };
  }

  const result = validateChatMessageForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  let messageId = "";
  try {
    const message = await db.directMessage.create({
      data: { senderId: session.user.id, recipientId, body: result.data.body },
      select: { id: true },
    });
    messageId = message.id;
  } catch {
    return { status: "error", message: "Your message could not be sent. Please try again shortly.", values: result.data };
  }

  await createNotification({
    userId: recipientId,
    type: "message",
    title: `New message from ${session.user.name}`,
    body: result.data.body.slice(0, 140),
    href: `/dashboard/messages?to=${session.user.id}`,
  });

  void sendCommunicationEmail({
    to: recipient.email,
    name: recipient.name,
    subject: `New message from ${session.user.name}`,
    eyebrow: "Direct message",
    messageLabel: "Message",
    message: result.data.body,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/messages?to=${session.user.id}`,
    trackLabel: "Open conversation",
    eventType: "direct_message",
    sourceId: messageId,
  }).catch(() => console.warn("messages: communication email failed"));

  revalidatePath("/dashboard/messages");
  return { status: "success" };
}

/** Clears unread flags for an opened thread (idempotent, called on mount). */
export async function markConversationRead(partnerId: string): Promise<void> {
  const session = await requireUser();
  if (!partnerId) return;
  await markDirectThreadRead(session.user.id, partnerId);
  revalidatePath("/dashboard/messages");
}
