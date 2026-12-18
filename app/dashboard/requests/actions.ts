"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/admin-auth";
import { rateLimit } from "@/lib/rate-limit";
import { newReference } from "@/lib/seller-validation";
import { validateServiceRequestForm, type ServiceRequestFormState } from "@/lib/service-request-validation";
import { validateMessageBody, type MessageFormState } from "@/lib/engagement-validation";
import { markMessagesRead, notifyStaffMembers } from "@/lib/service-requests";
import { notifyAdminEvent } from "@/lib/admin-notifications";
import { sendCommunicationEmail } from "@/lib/email";

function revalidateRequestPages(requestId?: string) {
  revalidatePath("/dashboard/requests");
  revalidatePath("/admin/requests");
  revalidatePath("/admin");
  if (requestId) {
    revalidatePath(`/dashboard/requests/${requestId}`);
    revalidatePath(`/admin/requests/${requestId}`);
  }
}

/** Submit a new service request from the signed-in user's dashboard. */
export async function createRequest(_prev: ServiceRequestFormState, form: FormData): Promise<ServiceRequestFormState> {
  const session = await requireUser();

  const limit = rateLimit(`service-request-user:${session.user.id}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many requests. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const result = validateServiceRequestForm(form, "dashboard");
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  const reference = newReference();
  let createdId = "";
  try {
    const created = await db.serviceRequest.create({
      data: {
        reference,
        userId: session.user.id,
        name: result.data.name,
        email: result.data.email,
        organisation: result.data.organisation || null,
        phone: result.data.phone || null,
        title: result.data.title,
        category: result.data.category,
        description: result.data.description,
        budget: result.data.budget || null,
        timeline: result.data.timeline || null,
        source: "dashboard",
      },
    });
    createdId = created.id;
  } catch {
    return {
      status: "error",
      message: "Your request could not be recorded because of a server problem. Please try again shortly.",
      values: { ...result.data },
    };
  }

  await notifyStaffMembers({
    type: "request",
    title: `New service request: ${result.data.title}`,
    body: `${result.data.name} submitted a ${result.data.category} request (${reference}).`,
    href: "/admin/requests",
  });
  void notifyAdminEvent({
    type: "project_request",
    actor: `${result.data.name} <${result.data.email}>`,
    details: {
      Reference: reference,
      Title: result.data.title,
      Category: result.data.category,
      Source: "dashboard",
      Budget: result.data.budget || "Not provided",
      Timeline: result.data.timeline || "Not provided",
    },
    href: `/admin/requests/${createdId}`,
    sourceId: createdId,
  });

  revalidatePath("/dashboard/requests");
  redirect(`/dashboard/requests/${createdId}`);
}

/** The client accepts the pending proposal — this creates the engagement (contract). */
export async function acceptProposal(form: FormData): Promise<void> {
  const session = await requireUser();
  const requestId = String(form.get("requestId") ?? "");
  const proposalId = String(form.get("proposalId") ?? "");
  if (!requestId || !proposalId) return;

  const request = await db.serviceRequest.findFirst({
    where: { id: requestId, userId: session.user.id },
    select: { id: true, title: true, status: true },
  });
  if (!request || request.status !== "PROPOSED") return;

  const proposal = await db.proposal.findFirst({
    where: { id: proposalId, requestId, status: "SENT" },
    select: { id: true },
  });
  if (!proposal) return;

  const now = new Date();
  await db.$transaction([
    db.proposal.update({ where: { id: proposalId }, data: { status: "ACCEPTED", respondedAt: now } }),
    db.serviceRequest.update({ where: { id: requestId }, data: { status: "ACCEPTED" } }),
    db.engagement.create({ data: { requestId, proposalId, title: request.title } }),
  ]);

  await notifyStaffMembers({
    type: "reply",
    title: `Proposal accepted: ${request.title}`,
    body: `${session.user.name} accepted the proposal — the engagement is now active.`,
    href: `/admin/requests/${requestId}`,
  });
  void notifyAdminEvent({
    type: "proposal_accepted",
    actor: `${session.user.name} <${session.user.email}>`,
    details: { Request: request.title, "Request ID": requestId },
    href: `/admin/requests/${requestId}`,
    sourceId: requestId,
  });

  revalidateRequestPages(requestId);
  redirect(`/dashboard/requests/${requestId}`);
}

/** The client declines the pending proposal; staff may send a revised one. */
export async function declineProposal(form: FormData): Promise<void> {
  const session = await requireUser();
  const requestId = String(form.get("requestId") ?? "");
  const proposalId = String(form.get("proposalId") ?? "");
  if (!requestId || !proposalId) return;

  const request = await db.serviceRequest.findFirst({
    where: { id: requestId, userId: session.user.id },
    select: { id: true, title: true, status: true },
  });
  if (!request || request.status !== "PROPOSED") return;

  const proposal = await db.proposal.findFirst({
    where: { id: proposalId, requestId, status: "SENT" },
    select: { id: true },
  });
  if (!proposal) return;

  const now = new Date();
  await db.$transaction([
    db.proposal.update({ where: { id: proposalId }, data: { status: "DECLINED", respondedAt: now } }),
    db.serviceRequest.update({ where: { id: requestId }, data: { status: "DECLINED" } }),
  ]);

  await notifyStaffMembers({
    type: "reply",
    title: `Proposal declined: ${request.title}`,
    body: `${session.user.name} declined the proposal. A revised one can be sent.`,
    href: `/admin/requests/${requestId}`,
  });
  void notifyAdminEvent({
    type: "proposal_declined",
    actor: `${session.user.name} <${session.user.email}>`,
    details: { Request: request.title, "Request ID": requestId },
    href: `/admin/requests/${requestId}`,
    sourceId: requestId,
  });

  revalidateRequestPages(requestId);
  redirect(`/dashboard/requests/${requestId}`);
}

/** The client replies on the request's message thread. */
export async function sendClientMessage(_prev: MessageFormState, form: FormData): Promise<MessageFormState> {
  const session = await requireUser();
  const requestId = String(form.get("requestId") ?? "");
  if (!requestId) return { status: "error", message: "This request is no longer available." };

  const request = await db.serviceRequest.findFirst({
    where: { id: requestId, userId: session.user.id },
    select: { id: true, title: true, reference: true },
  });
  if (!request) return { status: "error", message: "This request is no longer available." };

  const limit = rateLimit(`request-message-user:${session.user.id}`, 30, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many messages. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const result = validateMessageBody(form);
  if (!result.ok) return { status: "error", message: result.message, values: { body: result.body } };

  await db.requestMessage.create({
    data: { requestId, senderId: session.user.id, fromStaff: false, body: result.body },
  });

  await notifyStaffMembers({
    type: "message",
    title: `New message: ${request.title}`,
    body: `${session.user.name}: ${result.body.slice(0, 140)}`,
    href: `/admin/requests/${requestId}`,
  });
  void notifyAdminEvent({
    type: "project_request_reply",
    actor: `${session.user.name} <${session.user.email}>`,
    details: {
      Request: request.title,
      "Request ID": requestId,
      Message: result.body.slice(0, 500),
    },
    href: `/admin/requests/${requestId}`,
    sourceId: requestId,
  });

  void sendCommunicationEmail({
    to: process.env.CONTACT_TO_EMAIL || "tensorafrica@gmail.com",
    name: "Tensorafrica team",
    subject: `Request reply · ${request.reference}`,
    eyebrow: "Request reply",
    messageLabel: "Message",
    message: result.body,
    reference: request.reference,
    replyTo: session.user.email,
    eventType: "request_reply",
    sourceId: requestId,
  }).catch(() => console.warn("requests: reply email failed"));

  revalidatePath(`/dashboard/requests/${requestId}`);
  revalidatePath("/dashboard/requests");
  return { status: "idle" };
}

/** Called by the detail page on mount so staff replies clear their unread badge. */
export async function markThreadRead(requestId: string): Promise<void> {
  if (!requestId) return;
  const session = await requireUser();
  const owned = await db.serviceRequest.findFirst({
    where: { id: requestId, userId: session.user.id },
    select: { id: true },
  });
  if (!owned) return;
  await markMessagesRead(requestId, "client");
}
