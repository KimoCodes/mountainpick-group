"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { validateTicketReply, SUPPORT_STATUSES, type SupportStatus } from "@/lib/support-validation";
import { markTicketRead } from "@/lib/support";
import { notifyStaffMembers } from "@/lib/service-requests";
import { createNotification } from "@/lib/notifications";
import { sendCommunicationEmail, sendSupportReplyEmail } from "@/lib/email";

export type StaffReplyState = {
  status: "idle" | "error";
  message?: string;
  values?: { body?: string };
};

/** Staff reply on a ticket: posts the message, flips to ANSWERED and notifies the buyer. */
export async function staffReplyTicket(_prev: StaffReplyState, form: FormData): Promise<StaffReplyState> {
  return withAdminActionLog("staffReplyTicket", async () => {
  const session = await requireStaff();

  const id = String(form.get("id") ?? "");
  if (!id) return { status: "error", message: "This ticket no longer exists." };

  const ticket = await db.supportTicket.findFirst({
    where: { id },
    select: { id: true, reference: true, subject: true, status: true, buyerId: true, buyerName: true, buyerEmail: true },
  });
  if (!ticket) return { status: "error", message: "This ticket no longer exists." };
  if (ticket.status === "CLOSED") return { status: "error", message: "This ticket is closed. Reopen it to reply." };

  const result = validateTicketReply(form);
  if (!result.ok) return { status: "error", message: result.error, values: { body: typeof form.get("body") === "string" ? String(form.get("body")).slice(0, 5000) : "" } };
  const channel = String(form.get("channel") ?? "BOTH");
  if (!["EMAIL", "IN_APP", "BOTH"].includes(channel)) {
    return { status: "error", message: "Choose an email or in-app delivery channel." };
  }

  const now = new Date();
  try {
    await db.$transaction([
      db.supportMessage.create({ data: { ticketId: ticket.id, body: result.body, fromStaff: true, authorId: session.user.id } }),
      db.supportTicket.update({
        where: { id: ticket.id },
        // Staff replied → buyer's turn; staff has read everything up to their reply.
        data: { status: "ANSWERED", staffReadAt: now, updatedAt: now },
      }),
    ]);
  } catch {
    return { status: "error", message: "Your reply could not be sent. Please try again." };
  }

  if (channel === "IN_APP" || channel === "BOTH") {
    await createNotification({
      userId: ticket.buyerId ?? "",
      type: "support",
      title: `Support replied: ${ticket.subject}`,
      body: `The team replied to ticket ${ticket.reference}. Open it to continue the conversation.`,
      href: `/dashboard/support/${ticket.id}`,
    });
  }

  if (channel === "EMAIL" || channel === "BOTH") {
    void sendSupportReplyEmail({
      reference: ticket.reference,
      subject: ticket.subject,
      to: ticket.buyerEmail,
      toName: ticket.buyerName,
      message: result.body,
      sourceId: ticket.id,
    }).catch(() => undefined);
  }

  void notifyStaffMembers({
    type: "support",
    title: `Replied to ticket ${ticket.reference}`,
    body: `${session.user.email} replied to “${ticket.subject}”.`,
    href: `/admin/support/${ticket.id}`,
  });

  revalidatePath(`/admin/support/${ticket.id}`);
  revalidatePath("/admin/support");
  revalidatePath("/dashboard/support");
  return { status: "idle" };

  });
}

/** Staff sets ticket status (open / answered / closed). */
export async function setTicketStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setTicketStatus", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "") as SupportStatus;
  if (!id || !SUPPORT_STATUSES.includes(status)) return;

  const ticket = await db.supportTicket.findFirst({
    where: { id },
    select: { id: true, reference: true, subject: true, status: true, buyerName: true, buyerEmail: true },
  });
  if (!ticket || ticket.status === status) return;

  await db.supportTicket.update({
    where: { id: ticket.id },
    data: { status, ...(status === "OPEN" || status === "ANSWERED" ? { staffReadAt: new Date() } : {}) },
  });

  void sendCommunicationEmail({
    to: ticket.buyerEmail,
    name: ticket.buyerName,
    subject: `Support ticket ${status.toLowerCase()}: ${ticket.subject}`,
    eyebrow: "Support update",
    messageLabel: "Status",
    message: `Ticket ${ticket.reference} is now ${status.toLowerCase()}.`,
    reference: ticket.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/support/${ticket.id}`,
    trackLabel: "Open the ticket",
    eventType: "support_status",
    sourceId: ticket.id,
  }).catch(() => console.warn("support: status email failed"));

  revalidatePath(`/admin/support/${ticket.id}`);
  revalidatePath("/admin/support");
  revalidatePath("/dashboard/support");

  });
}

/** Marks the staff side of the thread as read when they open it. */
export async function markStaffThreadRead(id: string): Promise<void> {
  return withAdminActionLog("markStaffThreadRead", async () => {
  await requireStaff();
  if (!id) return;
  const ticket = await db.supportTicket.findFirst({ where: { id }, select: { id: true } });
  if (!ticket) return;
  await markTicketRead(id, "staff");
  revalidatePath("/admin/support");
  revalidatePath(`/admin/support/${id}`);

  });
}
