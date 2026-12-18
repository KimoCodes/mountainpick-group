"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { STAFF_ROLES } from "@/lib/roles";
import { isInquiryStatus, isInquiryType, type InquiryStatus, type InquiryType } from "@/lib/inquiry-workflow";
import { enqueueEmail, renderEmail } from "@/lib/email";
import { validateInquiryReplyForm } from "@/lib/admin-messaging-validation";
import { createNotification } from "@/lib/notifications";
import { sendCommunicationEmail } from "@/lib/email";

// Prisma model delegates of different models cannot be called through a union type,
// so every DB operation branches on the inquiry type explicitly.

type InquiryPatch = {
  read?: boolean;
  status?: InquiryStatus;
  assignedToId?: string | null;
  followUpAt?: Date | null;
};

async function getReadFlag(type: InquiryType, id: string): Promise<boolean | null> {
  if (type === "listing") {
    const row = await db.listingInquiry.findUnique({ where: { id }, select: { read: true } });
    return row?.read ?? null;
  }
  const row = await db.contactInquiry.findUnique({ where: { id }, select: { read: true } });
  return row?.read ?? null;
}

async function inquiryExists(type: InquiryType, id: string): Promise<boolean> {
  if (type === "listing") {
    return (await db.listingInquiry.findUnique({ where: { id }, select: { id: true } })) !== null;
  }
  return (await db.contactInquiry.findUnique({ where: { id }, select: { id: true } })) !== null;
}

async function patchInquiry(type: InquiryType, id: string, data: InquiryPatch): Promise<void> {
  if (type === "listing") {
    await db.listingInquiry.updateMany({ where: { id }, data });
    return;
  }
  await db.contactInquiry.updateMany({ where: { id }, data });
}

function revalidateInbox(type?: InquiryType, id?: string) {
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  revalidatePath("/admin/listings");
  if (type && id) revalidatePath(`/admin/inquiries/${type}/${id}`);
}

function readTarget(form: FormData): { type: InquiryType; id: string } | null {
  const type = String(form.get("type") ?? "");
  const id = String(form.get("id") ?? "");
  if (!isInquiryType(type) || !id) return null;
  return { type, id };
}

export async function toggleInquiryRead(form: FormData): Promise<void> {
  return withAdminActionLog("toggleInquiryRead", async () => {
  await requireStaff();

  const target = readTarget(form);
  if (!target) return;

  const read = await getReadFlag(target.type, target.id);
  if (read === null) return;

  await patchInquiry(target.type, target.id, { read: !read });
  revalidateInbox(target.type, target.id);

  });
}

export async function setInquiryStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setInquiryStatus", async () => {
  await requireStaff();

  const target = readTarget(form);
  const status = String(form.get("status") ?? "");
  if (!target || !isInquiryStatus(status)) return;

  const inquiry =
    target.type === "listing"
      ? await db.listingInquiry.findUnique({
          where: { id: target.id },
          select: { id: true, name: true, email: true, reference: true, listing: { select: { title: true } } },
        })
      : await db.contactInquiry.findUnique({
          where: { id: target.id },
          select: { id: true, name: true, email: true, reference: true, subject: true },
        });
  if (!inquiry) return;

  await patchInquiry(target.type, target.id, { status });
  let title = "";
  if (target.type === "listing" && "listing" in inquiry) {
    title = inquiry.listing.title;
  } else if ("subject" in inquiry) {
    title = inquiry.subject;
  }
  void sendCommunicationEmail({
    to: inquiry.email,
    name: inquiry.name,
    subject: `Inquiry status updated: ${title}`,
    eyebrow: "Inquiry update",
    messageLabel: "Status",
    message: `Your inquiry "${title}" is now ${status.toLowerCase()}.`,
    reference: inquiry.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/track`,
    trackLabel: "Track your inquiry",
    eventType: "inquiry_status",
    sourceId: inquiry.id,
  }).catch(() => console.warn("inquiries: status email failed"));
  revalidateInbox(target.type, target.id);

  });
}

export async function assignInquiry(form: FormData): Promise<void> {
  return withAdminActionLog("assignInquiry", async () => {
  await requireStaff();

  const target = readTarget(form);
  if (!target) return;

  const assigneeId = String(form.get("assigneeId") ?? "").trim();
  if (assigneeId) {
    // Only existing staff members can be assigned.
    const assignee = await db.user.findFirst({
      where: { id: assigneeId, role: { in: [...STAFF_ROLES] } },
      select: { id: true },
    });
    if (!assignee) return;
  }

  await patchInquiry(target.type, target.id, { assignedToId: assigneeId || null });
  revalidateInbox(target.type, target.id);

  });
}

export async function setFollowUp(form: FormData): Promise<void> {
  return withAdminActionLog("setFollowUp", async () => {
  await requireStaff();

  const target = readTarget(form);
  if (!target) return;

  const raw = String(form.get("followUpAt") ?? "").trim();
  let followUpAt: Date | null = null;
  if (raw) {
    const parsed = new Date(`${raw}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return;
    followUpAt = parsed;
  }

  await patchInquiry(target.type, target.id, { followUpAt });
  revalidateInbox(target.type, target.id);

  });
}

export async function addInquiryNote(form: FormData): Promise<void> {
  return withAdminActionLog("addInquiryNote", async () => {
  const session = await requireStaff();

  const target = readTarget(form);
  const body = String(form.get("body") ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 2000);
  if (!target || body.length < 2) return;
  if (!(await inquiryExists(target.type, target.id))) return;

  await db.inquiryNote.create({
    data: {
      inquiryType: target.type,
      inquiryId: target.id,
      body,
      authorId: session.user.id,
    },
  });
  revalidateInbox(target.type, target.id);

  });
}

export async function deleteInquiry(form: FormData): Promise<void> {
  return withAdminActionLog("deleteInquiry", async () => {
  await requireStaff();

  const target = readTarget(form);
  if (!target) return;
  if (!(await inquiryExists(target.type, target.id))) return;

  // InquiryNote has no FK to either inquiry table — remove notes in the same transaction.
  if (target.type === "listing") {
    await db.$transaction([
      db.inquiryNote.deleteMany({ where: { inquiryType: "listing", inquiryId: target.id } }),
      db.listingInquiry.delete({ where: { id: target.id } }),
    ]);
  } else {
    await db.$transaction([
      db.inquiryNote.deleteMany({ where: { inquiryType: "contact", inquiryId: target.id } }),
      db.contactInquiry.delete({ where: { id: target.id } }),
    ]);
  }
  revalidateInbox(target.type, target.id);

  });
}

export type InquiryReplyState = {
  status: "idle" | "error" | "success";
  message?: string;
};

/** Admin reply by email to a contact or listing inquiry without requiring an account. */
export async function replyInquiryByEmail(
  _prev: InquiryReplyState,
  form: FormData,
): Promise<InquiryReplyState> {
  return withAdminActionLog("replyInquiryByEmail", async () => {
  const session = await requireAdmin();
  const target = readTarget(form);
  if (!target) return { status: "error", message: "This inquiry is no longer available." };

  const result = validateInquiryReplyForm(form);
  if (!result.ok) return { status: "error", message: result.error };
  const channelValue = String(form.get("channel") ?? "EMAIL");
  if (!["EMAIL", "IN_APP", "BOTH"].includes(channelValue)) {
    return { status: "error", message: "Choose an email or in-app delivery channel." };
  }
  const channel = channelValue as "EMAIL" | "IN_APP" | "BOTH";
  if (!["EMAIL", "IN_APP", "BOTH"].includes(channel)) {
    return { status: "error", message: "Choose an email or in-app delivery channel." };
  }

  const inquiry =
    target.type === "listing"
      ? await db.listingInquiry.findUnique({
          where: { id: target.id },
          select: {
            id: true,
            name: true,
            email: true,
            reference: true,
            userId: true,
            listing: { select: { title: true } },
          },
        })
      : await db.contactInquiry.findUnique({
          where: { id: target.id },
          select: { id: true, name: true, email: true, reference: true, subject: true, userId: true },
        });
  if (!inquiry) return { status: "error", message: "This inquiry is no longer available." };
  if (channel === "IN_APP" && !inquiry.userId) {
    return { status: "error", message: "In-app reply requires a linked account. Choose email instead." };
  }

  let messageId = "";
  let recipientId = "";
  try {
    const message = await db.adminMessage.create({
      data: {
        senderId: session.user.id,
        senderName: session.user.name,
        subject: result.data.subject,
        body: result.data.body,
        channel,
        audience: "INQUIRY",
        isMarketing: false,
        recipientCount: 1,
      },
      select: { id: true },
    });
    messageId = message.id;
    const recipient = await db.adminMessageRecipient.create({
      data: {
        messageId,
        recipientType: "INQUIRY",
        recipientId: inquiry.id,
        recipientName: inquiry.name,
        recipientEmail: inquiry.email,
        inAppStatus: channel === "IN_APP" || channel === "BOTH" ? "PENDING" : "NOT_APPLICABLE",
        emailStatus: channel === "EMAIL" || channel === "BOTH" ? "PENDING" : "NOT_APPLICABLE",
      },
      select: { id: true },
    });
    recipientId = recipient.id;
  } catch {
    console.error("inquiries: reply history write failed");
    return { status: "error", message: "The reply could not be recorded. Please try again." };
  }

  if (channel === "IN_APP" || channel === "BOTH") {
    if (inquiry.userId) {
      try {
        const notification = await createNotification({
          userId: inquiry.userId,
          type: "reply",
          title: result.data.subject,
          body: result.data.body,
          href: "/dashboard/inquiries",
        });
        if (!notification) throw new Error("Notification was not created");
        await db.adminMessageRecipient.update({
          where: { id: recipientId },
          data: { inAppStatus: "SENT", notificationId: notification.id },
        });
      } catch {
        await db.adminMessageRecipient.update({
          where: { id: recipientId },
          data: { inAppStatus: "FAILED", inAppError: "In-app delivery failed" },
        });
      }
    } else {
      await db.adminMessageRecipient.update({
        where: { id: recipientId },
        data: { inAppStatus: "FAILED", inAppError: "No account is linked to this inquiry" },
      });
    }
  }

  let deliveryId: string | null = null;
  if (channel === "EMAIL" || channel === "BOTH") {
    const email = renderEmail({
      eyebrow: "Reply from Tensorafrica",
      title: result.data.subject,
      intro: `Hello ${inquiry.name},`,
      messageLabel: "Reply",
      message: result.data.body,
    });
    deliveryId = await enqueueEmail({
      to: inquiry.email,
      subject: `[Tensorafrica] ${result.data.subject} · ${inquiry.reference}`.slice(0, 200),
      text: email.text,
      html: email.html,
      replyTo: process.env.CONTACT_TO_EMAIL || "tensorafrica@gmail.com",
      eventType: "inquiry_reply",
      sourceId: inquiry.id,
      adminMessageRecipientId: recipientId,
    });
    if (!deliveryId) {
      await db.adminMessageRecipient.update({
        where: { id: recipientId },
        data: { emailStatus: "FAILED", emailError: "Email could not be queued" },
      });
    }
  }

  revalidateInbox(target.type, target.id);
  revalidatePath("/admin/messages");
  return {
    status: "success",
    message:
      channel === "IN_APP"
        ? "In-app reply recorded."
        : deliveryId
          ? "Reply queued for delivery."
          : "Reply recorded, but email could not be queued.",
  };

  });
}
