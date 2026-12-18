"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { newReference } from "@/lib/seller-validation";
import { notifyStaffMembers } from "@/lib/service-requests";
import { validateTicketForm, validateTicketReply, type TicketFormState } from "@/lib/support-validation";
import { markTicketRead } from "@/lib/support";
import { notifyAdminEvent } from "@/lib/admin-notifications";
import { sendCommunicationEmail, sendSupportTicketEmail } from "@/lib/email";

export type TicketReplyState = {
  status: "idle" | "error";
  message?: string;
  values?: { body?: string };
};

/**
 * Opens a new support ticket from an order and/or product.
 * orderId / listingId come as hidden fields; at least one must be present
 * and an orderId must belong to the signed-in buyer.
 */
export async function createTicket(_prev: TicketFormState, form: FormData): Promise<TicketFormState> {
  const session = await getSession();
  if (!session) return { status: "error", message: "Sign in to open a support ticket." };

  const limit = rateLimit(`support:${session.user.id}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many tickets. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const result = validateTicketForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  const orderId = String(form.get("orderId") ?? "").trim();
  const listingId = String(form.get("listingId") ?? "").trim();
  if (!orderId && !listingId) {
    return { status: "error", message: "This ticket needs a related order or product." };
  }

  let contextTitle = "";
  if (orderId) {
    const order = await db.order.findFirst({
      where: { id: orderId, buyerId: session.user.id },
      select: { id: true, listing: { select: { title: true } } },
    });
    if (!order) return { status: "error", message: "That order was not found on your account." };
    contextTitle = order.listing.title;
  } else {
    const listing = await db.listing.findFirst({ where: { id: listingId }, select: { title: true } });
    if (!listing) return { status: "error", message: "That product was not found." };
    contextTitle = listing.title;
  }

  const reference = newReference();
  let ticketId = "";
  try {
    const ticket = await db.supportTicket.create({
      data: {
        reference,
        subject: result.data.subject,
        body: result.data.body,
        status: "OPEN",
        orderId: orderId || null,
        listingId: orderId ? null : listingId,
        buyerId: session.user.id,
        buyerName: session.user.name,
        buyerEmail: session.user.email,
        messages: { create: { body: result.data.body, fromStaff: false, authorId: session.user.id } },
        buyerReadAt: new Date(),
      },
    });
    ticketId = ticket.id;
  } catch {
    return { status: "error", message: "Your ticket could not be created because of a server problem. Please try again shortly." };
  }

  await notifyStaffMembers({
    type: "support",
    title: `New support ticket: ${result.data.subject}`,
    body: `${session.user.name} opened ${reference} about ${contextTitle}.`,
    href: "/admin/support",
  });

  void sendCommunicationEmail({
    to: session.user.email,
    name: session.user.name,
    subject: `Support ticket received: ${result.data.subject}`,
    eyebrow: "Support confirmation",
    messageLabel: "Your message",
    message: result.data.body,
    reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/support/${ticketId}`,
    trackLabel: "Open your ticket",
    eventType: "support_ticket_confirmation",
    sourceId: ticketId,
  }).catch(() => console.warn("support: confirmation email failed"));

  void sendSupportTicketEmail({
    reference,
    subject: result.data.subject,
    buyerName: session.user.name,
    buyerEmail: session.user.email,
    context: contextTitle,
    body: result.data.body,
  }).catch(() => console.warn("support: staff email failed"));

  void notifyAdminEvent({
    type: "support_ticket_opened",
    actor: `${session.user.name} <${session.user.email}>`,
    details: {
      Reference: reference,
      Subject: result.data.subject,
      Related: contextTitle,
      Message: result.data.body.slice(0, 500),
    },
    href: `/admin/support/${ticketId}`,
    sourceId: ticketId,
  });

  revalidatePath("/dashboard/support");
  redirect(`/dashboard/support/${ticketId}`);
}

/** Buyer reply on their own ticket. */
export async function replyTicket(_prev: TicketReplyState, form: FormData): Promise<TicketReplyState> {
  const session = await getSession();
  if (!session) return { status: "error", message: "Sign in to reply." };

  const id = String(form.get("id") ?? "");
  if (!id) return { status: "error", message: "This ticket no longer exists." };

  const ticket = await db.supportTicket.findFirst({
    where: { id, buyerId: session.user.id },
    select: { id: true, reference: true, subject: true, status: true },
  });
  if (!ticket) return { status: "error", message: "This ticket no longer exists." };
  if (ticket.status === "CLOSED") return { status: "error", message: "This ticket is closed. Reopen it to reply." };

  const result = validateTicketReply(form);
  if (!result.ok) return { status: "error", message: result.error, values: { body: typeof form.get("body") === "string" ? String(form.get("body")).slice(0, 5000) : "" } };

  const now = new Date();
  try {
    await db.$transaction([
      db.supportMessage.create({ data: { ticketId: ticket.id, body: result.body, fromStaff: false, authorId: session.user.id } }),
      db.supportTicket.update({
        where: { id: ticket.id },
        // Buyer replied → staff turn again; buyer has read everything up to their reply.
        data: { status: "OPEN", buyerReadAt: now, updatedAt: now },
      }),
    ]);
  } catch {
    return { status: "error", message: "Your reply could not be sent. Please try again." };
  }

  await notifyStaffMembers({
    type: "support",
    title: `Reply on ticket ${ticket.reference}`,
    body: `${session.user.name} replied to “${ticket.subject}”.`,
    href: `/admin/support/${ticket.id}`,
  });
  void notifyAdminEvent({
    type: "support_ticket_reply",
    actor: `${session.user.name} <${session.user.email}>`,
    details: {
      Reference: ticket.reference,
      Subject: ticket.subject,
      Message: result.body.slice(0, 500),
    },
    href: `/admin/support/${ticket.id}`,
    sourceId: ticket.id,
  });

  void sendSupportTicketEmail({
    reference: ticket.reference,
    subject: ticket.subject,
    buyerName: session.user.name,
    buyerEmail: session.user.email,
    context: "Support ticket reply",
    body: result.body,
  }).catch(() => console.warn("support: reply staff email failed"));

  revalidatePath(`/dashboard/support/${ticket.id}`);
  revalidatePath("/dashboard/support");
  revalidatePath("/admin/support");
  return { status: "idle" };
}

/** Buyer closes or reopens their own ticket. */
export async function setTicketStatus(form: FormData): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!id || (status !== "CLOSED" && status !== "OPEN")) return;

  const ticket = await db.supportTicket.findFirst({ where: { id, buyerId: session.user.id }, select: { id: true, status: true } });
  if (!ticket) return;
  // Buyer may close an active ticket or reopen a closed one — nothing else.
  if (status === "CLOSED" && ticket.status === "CLOSED") return;
  if (status === "OPEN" && ticket.status !== "CLOSED") return;

  await db.supportTicket.update({ where: { id: ticket.id }, data: { status, buyerReadAt: new Date() } });

  revalidatePath(`/dashboard/support/${ticket.id}`);
  revalidatePath("/dashboard/support");
  revalidatePath("/admin/support");
}

/** Marks the thread read for the buyer (fires on opening the ticket). */
export async function markBuyerThreadRead(id: string): Promise<void> {
  const session = await getSession();
  if (!session || !id) return;
  const ticket = await db.supportTicket.findFirst({ where: { id, buyerId: session.user.id }, select: { id: true } });
  if (!ticket) return;
  await markTicketRead(id, "buyer");
  revalidatePath("/dashboard/support");
  revalidatePath(`/dashboard/support/${id}`);
}
