"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { saveUpload, collectFiles } from "@/lib/uploads";
import {
  STAFF_SETTABLE_REQUEST_STATUSES,
  isServiceRequestStatus,
} from "@/lib/service-request-validation";
import {
  canSendProposal,
  canWithdrawProposal,
  validateProposalForm,
  type ProposalFormState,
} from "@/lib/proposal-validation";
import {
  canDeleteInvoice,
  isEngagementStatus,
  isInvoiceStatus,
  isMilestoneStatus,
  validateInvoiceForm,
  validateMilestoneForm,
  validateMessageBody,
  type MilestoneFormState,
  type InvoiceFormState,
  type MessageFormState,
} from "@/lib/engagement-validation";
import { markMessagesRead, nextInvoiceNumber, notifyRequestOwner } from "@/lib/service-requests";
import { sendCommunicationEmail } from "@/lib/email";

export type UploadState = {
  status: "idle" | "error" | "success";
  message?: string;
};

function revalidateRequestPages(requestId?: string) {
  revalidatePath("/admin/requests");
  revalidatePath("/admin");
  revalidatePath("/dashboard/requests");
  if (requestId) {
    revalidatePath(`/admin/requests/${requestId}`);
    revalidatePath(`/dashboard/requests/${requestId}`);
  }
}

async function getRequestRow(id: string) {
  if (!id) return null;
  return db.serviceRequest.findFirst({
    where: { id },
    select: {
      id: true,
      title: true,
      status: true,
      userId: true,
      name: true,
      email: true,
      reference: true,
      engagement: { select: { id: true } },
      _count: { select: { proposals: { where: { status: "SENT" } } } },
    },
  });
}

function emailRequestOwner(
  request: { name: string; email: string; reference: string },
  subject: string,
  message: string,
  eventType: string,
  sourceId: string,
): void {
  void sendCommunicationEmail({
    to: request.email,
    name: request.name,
    subject,
    eyebrow: "Request update",
    messageLabel: "Update",
    message,
    reference: request.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/track`,
    trackLabel: "Track your request",
    eventType,
    sourceId,
  }).catch(() => console.warn("requests: communication email failed"));
}

async function getEngagementRow(id: string) {
  if (!id) return null;
  return db.engagement.findFirst({
    where: { id },
    select: {
      id: true,
      status: true,
      completedAt: true,
      request: {
        select: { id: true, title: true, userId: true, name: true, email: true, reference: true },
      },
    },
  });
}

// ---------------------------------------------------------------------------
// Request workflow (staff)
// ---------------------------------------------------------------------------

/** Sets the staff-managed status (in review / closed). Proposal states stay flow-driven. */
export async function setRequestStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setRequestStatus", async () => {
  await requireStaff();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!isServiceRequestStatus(status)) return;

  const request = await getRequestRow(id);
  if (!request) return;
  // ACCEPTED is engagement-owned; PROPOSED must go through the proposal flow.
  if (request.engagement || request.status === "PROPOSED" || request._count.proposals > 0) return;
  if (!(STAFF_SETTABLE_REQUEST_STATUSES as readonly string[]).includes(status)) return;

  await db.serviceRequest.update({ where: { id }, data: { status } });

  await notifyRequestOwner(request, {
    type: "request",
    title: `Request updated: ${request.title}`,
    body: status === "CLOSED" ? "Your request has been closed. Contact us if you would like to reopen it." : "Our team is reviewing your request.",
    href: `/dashboard/requests/${id}`,
  });

  emailRequestOwner(
    request,
    `Request updated: ${request.title}`,
    status === "CLOSED"
      ? "Your request has been closed. Contact us if you would like to reopen it."
      : "Our team is reviewing your request.",
    "request_status",
    request.id,
  );

  revalidateRequestPages(id);

  });
}

/** Sends a proposal (quote) and moves the request to PROPOSED. */
export async function sendProposal(_prev: ProposalFormState, form: FormData): Promise<ProposalFormState> {
  return withAdminActionLog("sendProposal", async () => {
  const session = await requireStaff();
  const requestId = String(form.get("requestId") ?? "");

  const request = await getRequestRow(requestId);
  if (!request) return { status: "error" as const, message: "This request is no longer available." };
  if (!canSendProposal(request.status, request._count.proposals > 0)) {
    return { status: "error" as const, message: "A proposal cannot be sent for this request right now." };
  }

  const result = validateProposalForm(form);
  if (!result.ok) {
    return { status: "error" as const, message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  await db.$transaction([
    db.proposal.create({
      data: {
        requestId,
        summary: result.data.summary,
        amount: result.data.amount,
        currency: result.data.currency,
        validUntil: result.data.validUntil,
        notes: result.data.notes || null,
        createdById: session.user.id,
      },
    }),
    db.serviceRequest.update({ where: { id: requestId }, data: { status: "PROPOSED" } }),
  ]);

  await notifyRequestOwner(request, {
    type: "reply",
    title: `Proposal received: ${request.title}`,
    body: "A proposal is waiting for your response in the dashboard.",
    href: `/dashboard/requests/${requestId}`,
  });

  emailRequestOwner(
    request,
    `Proposal received: ${request.title}`,
    `${result.data.summary}\n\nAmount: ${result.data.amount} ${result.data.currency}${result.data.notes ? `\n\n${result.data.notes}` : ""}`,
    "request_proposal",
    requestId,
  );

  revalidateRequestPages(requestId);
  return { status: "idle" as const };

  });
}

/** Withdraws a pending proposal; the request returns to in review. */
export async function withdrawProposal(form: FormData): Promise<void> {
  return withAdminActionLog("withdrawProposal", async () => {
  await requireStaff();
  const proposalId = String(form.get("proposalId") ?? "");
  if (!proposalId) return;

  const proposal = await db.proposal.findFirst({
    where: { id: proposalId },
    select: {
      id: true,
      status: true,
      requestId: true,
      request: {
        select: { id: true, title: true, status: true, userId: true, name: true, email: true, reference: true },
      },
    },
  });
  if (!proposal || !canWithdrawProposal(proposal.status)) return;
  if (proposal.request.status !== "PROPOSED") return;

  await db.$transaction([
    db.proposal.update({ where: { id: proposalId }, data: { status: "WITHDRAWN" } }),
    db.serviceRequest.update({ where: { id: proposal.requestId }, data: { status: "IN_REVIEW" } }),
  ]);

  await notifyRequestOwner(proposal.request, {
    type: "reply",
    title: `Proposal withdrawn: ${proposal.request.title}`,
    body: "The previous proposal was withdrawn. We may send a revised one.",
    href: `/dashboard/requests/${proposal.requestId}`,
  });

  emailRequestOwner(
    proposal.request,
    `Proposal withdrawn: ${proposal.request.title}`,
    "The previous proposal was withdrawn. We may send a revised proposal.",
    "request_proposal_withdrawn",
    proposalId,
  );

  revalidateRequestPages(proposal.requestId);

  });
}

// ---------------------------------------------------------------------------
// Engagement management (staff)
// ---------------------------------------------------------------------------

export async function setEngagementStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setEngagementStatus", async () => {
  await requireStaff();
  const engagementId = String(form.get("engagementId") ?? "");
  const status = String(form.get("status") ?? "");
  if (!isEngagementStatus(status)) return;

  const engagement = await getEngagementRow(engagementId);
  if (!engagement) return;

  const now = new Date();
  await db.engagement.update({
    where: { id: engagementId },
    data: {
      status,
      completedAt: status === "COMPLETED" ? (engagement.completedAt ?? now) : null,
    },
  });

  await notifyRequestOwner(engagement.request, {
    type: "request",
    title: `Engagement ${status.toLowerCase()}: ${engagement.request.title}`,
    href: `/dashboard/requests/${engagement.request.id}`,
  });

  emailRequestOwner(
    engagement.request,
    `Engagement ${status.toLowerCase()}: ${engagement.request.title}`,
    `Your engagement for "${engagement.request.title}" is now ${status.toLowerCase()}.`,
    "engagement_status",
    engagement.id,
  );

  revalidateRequestPages(engagement.request.id);

  });
}

export async function addMilestone(_prev: MilestoneFormState, form: FormData): Promise<MilestoneFormState> {
  return withAdminActionLog("addMilestone", async () => {
  await requireStaff();
  const engagementId = String(form.get("engagementId") ?? "");
  const engagement = await getEngagementRow(engagementId);
  if (!engagement) return { status: "error" as const, message: "Engagement not found." };

  const result = validateMilestoneForm(form);
  if (!result.ok) {
    return { status: "error" as const, message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  const count = await db.milestone.count({ where: { engagementId } });
  await db.milestone.create({
    data: {
      engagementId,
      title: result.data.title,
      description: result.data.description || null,
      dueDate: result.data.dueDate,
      sortOrder: count,
    },
  });

  await notifyRequestOwner(engagement.request, {
    type: "request",
    title: `New milestone: ${result.data.title}`,
    body: `Added to ${engagement.request.title}.`,
    href: `/dashboard/requests/${engagement.request.id}`,
  });

  emailRequestOwner(
    engagement.request,
    `New milestone: ${result.data.title}`,
    `${result.data.description || "A new milestone was added."}\n\nDue: ${result.data.dueDate}`,
    "milestone_added",
    engagement.id,
  );

  revalidateRequestPages(engagement.request.id);
  return { status: "idle" as const };

  });
}

export async function setMilestoneStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setMilestoneStatus", async () => {
  await requireStaff();
  const milestoneId = String(form.get("milestoneId") ?? "");
  const status = String(form.get("status") ?? "");
  if (!isMilestoneStatus(status)) return;

  const milestone = await db.milestone.findFirst({
    where: { id: milestoneId },
    select: {
      id: true,
      status: true,
      title: true,
      engagement: {
        select: {
          id: true,
          request: {
            select: { id: true, title: true, userId: true, name: true, email: true, reference: true },
          },
        },
      },
    },
  });
  if (!milestone) return;

  const now = new Date();
  await db.milestone.update({
    where: { id: milestoneId },
    data: { status, completedAt: status === "COMPLETED" ? now : null },
  });

  if (status === "COMPLETED" && milestone.status !== "COMPLETED") {
    await notifyRequestOwner(milestone.engagement.request, {
      type: "request",
      title: `Milestone completed: ${milestone.title}`,
      body: `Completed on ${milestone.engagement.request.title}.`,
      href: `/dashboard/requests/${milestone.engagement.request.id}`,
    });

    emailRequestOwner(
      milestone.engagement.request,
      `Milestone completed: ${milestone.title}`,
      `The milestone "${milestone.title}" for "${milestone.engagement.request.title}" has been completed.`,
      "milestone_completed",
      milestone.id,
    );
  }

  revalidateRequestPages(milestone.engagement.request.id);

  });
}

export async function deleteMilestone(form: FormData): Promise<void> {
  return withAdminActionLog("deleteMilestone", async () => {
  await requireStaff();
  const milestoneId = String(form.get("milestoneId") ?? "");
  if (!milestoneId) return;

  const milestone = await db.milestone.findFirst({
    where: { id: milestoneId },
    select: { id: true, engagement: { select: { request: { select: { id: true } } } } },
  });
  if (!milestone) return;

  await db.milestone.delete({ where: { id: milestoneId } });
  revalidateRequestPages(milestone.engagement.request.id);

  });
}

// ---------------------------------------------------------------------------
// Invoices (records only — no payment processing)
// ---------------------------------------------------------------------------

export async function addInvoice(_prev: InvoiceFormState, form: FormData): Promise<InvoiceFormState> {
  return withAdminActionLog("addInvoice", async () => {
  await requireStaff();
  const engagementId = String(form.get("engagementId") ?? "");
  const engagement = await getEngagementRow(engagementId);
  if (!engagement) return { status: "error" as const, message: "Engagement not found." };

  const result = validateInvoiceForm(form);
  if (!result.ok) {
    return { status: "error" as const, message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  const number = await nextInvoiceNumber();
  await db.invoice.create({
    data: {
      engagementId,
      number,
      amount: result.data.amount,
      currency: result.data.currency,
      description: result.data.description || null,
      dueAt: result.data.dueAt,
    },
  });

  await notifyRequestOwner(engagement.request, {
    type: "request",
    title: `Invoice ${number} recorded`,
    body: `${result.data.description || engagement.request.title} — settle directly with Tensorafrica.`,
    href: `/dashboard/requests/${engagement.request.id}`,
  });

  emailRequestOwner(
    engagement.request,
    `Invoice ${number} recorded`,
    `${result.data.description || engagement.request.title}\n\nAmount: ${result.data.amount} ${result.data.currency}\nDue: ${result.data.dueAt}`,
    "invoice_recorded",
    number,
  );

  revalidateRequestPages(engagement.request.id);
  return { status: "idle" as const };

  });
}

export async function setInvoiceStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setInvoiceStatus", async () => {
  await requireStaff();
  const invoiceId = String(form.get("invoiceId") ?? "");
  const status = String(form.get("status") ?? "");
  if (!isInvoiceStatus(status)) return;

  const invoice = await db.invoice.findFirst({
    where: { id: invoiceId },
    select: {
      id: true,
      status: true,
      number: true,
      engagement: {
        select: {
          request: {
            select: { id: true, title: true, userId: true, name: true, email: true, reference: true },
          },
        },
      },
    },
  });
  if (!invoice) return;

  const now = new Date();
  await db.invoice.update({
    where: { id: invoiceId },
    data: { status, paidAt: status === "PAID" ? now : null },
  });

  if (status === "SENT" || status === "PAID") {
    await notifyRequestOwner(invoice.engagement.request, {
      type: "request",
      title: `Invoice ${invoice.number} ${status === "PAID" ? "marked paid" : "sent"}`,
      href: `/dashboard/requests/${invoice.engagement.request.id}`,
    });

    emailRequestOwner(
      invoice.engagement.request,
      `Invoice ${invoice.number} ${status === "PAID" ? "marked paid" : "sent"}`,
      `Invoice ${invoice.number} was ${status === "PAID" ? "marked paid" : "sent"}.`,
      "invoice_status",
      invoice.id,
    );
  }

  revalidateRequestPages(invoice.engagement.request.id);

  });
}

export async function deleteInvoice(form: FormData): Promise<void> {
  return withAdminActionLog("deleteInvoice", async () => {
  await requireStaff();
  const invoiceId = String(form.get("invoiceId") ?? "");
  if (!invoiceId) return;

  const invoice = await db.invoice.findFirst({
    where: { id: invoiceId },
    select: { id: true, status: true, engagement: { select: { request: { select: { id: true } } } } },
  });
  if (!invoice || !canDeleteInvoice(invoice.status)) return;

  await db.invoice.delete({ where: { id: invoiceId } });
  revalidateRequestPages(invoice.engagement.request.id);

  });
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export async function uploadDocument(_prev: UploadState, form: FormData): Promise<UploadState> {
  return withAdminActionLog("uploadDocument", async () => {
  const session = await requireStaff();
  const engagementId = String(form.get("engagementId") ?? "");
  const engagement = await getEngagementRow(engagementId);
  if (!engagement) return { status: "error", message: "Engagement not found." };

  const [file] = collectFiles(form, "file");
  if (!file) return { status: "error", message: "Choose a file to upload." };

  const saved = await saveUpload(file, "document", `engagements/${engagementId}`);
  if (!saved.ok) return { status: "error", message: saved.error };

  const titleRaw = String(form.get("title") ?? "").trim().slice(0, 150);
  const title = titleRaw || file.name || "Document";

  await db.engagementDocument.create({
    data: {
      engagementId,
      title,
      url: saved.url,
      fileType: (file.name.split(".").pop() ?? "").toLowerCase() || null,
      uploadedById: session.user.id,
    },
  });

  await notifyRequestOwner(engagement.request, {
    type: "request",
    title: `New document: ${title}`,
    body: `Shared on ${engagement.request.title}.`,
    href: `/dashboard/requests/${engagement.request.id}`,
  });

  emailRequestOwner(
    engagement.request,
    `New document: ${title}`,
    `A document titled "${title}" was shared for "${engagement.request.title}".`,
    "request_document",
    engagement.id,
  );

  revalidateRequestPages(engagement.request.id);
  return { status: "success", message: `"${title}" uploaded.` };

  });
}

export async function deleteDocument(form: FormData): Promise<void> {
  return withAdminActionLog("deleteDocument", async () => {
  await requireStaff();
  const documentId = String(form.get("documentId") ?? "");
  if (!documentId) return;

  const doc = await db.engagementDocument.findFirst({
    where: { id: documentId },
    select: { id: true, engagement: { select: { request: { select: { id: true } } } } },
  });
  if (!doc) return;

  await db.engagementDocument.delete({ where: { id: documentId } });
  revalidateRequestPages(doc.engagement.request.id);

  });
}

// ---------------------------------------------------------------------------
// Staff side of the message thread
// ---------------------------------------------------------------------------

export async function sendStaffMessage(_prev: MessageFormState, form: FormData): Promise<MessageFormState> {
  return withAdminActionLog("sendStaffMessage", async () => {
  const session = await requireStaff();
  const requestId = String(form.get("requestId") ?? "");
  if (!requestId) return { status: "error" as const, message: "Request not found." };

  const request = await db.serviceRequest.findFirst({
    where: { id: requestId },
    select: { id: true, title: true, userId: true, name: true, email: true, reference: true },
  });
  if (!request) return { status: "error" as const, message: "Request not found." };

  const result = validateMessageBody(form);
  if (!result.ok) return { status: "error" as const, message: result.message, values: { body: result.body } };

  const message = await db.requestMessage.create({
    data: { requestId, senderId: session.user.id, fromStaff: true, body: result.body },
    select: { id: true },
  });

  await notifyRequestOwner(request, {
    type: "message",
    title: `New message: ${request.title}`,
    body: `Tensorafrica: ${result.body.slice(0, 140)}`,
    href: `/dashboard/requests/${requestId}`,
  });

  void sendCommunicationEmail({
    to: request.email,
    name: request.name,
    subject: `New message: ${request.title}`,
    eyebrow: "Request message",
    messageLabel: "Message",
    message: result.body,
    reference: request.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/track`,
    trackLabel: "Track your request",
    eventType: "request_message",
    sourceId: message.id,
  }).catch(() => console.warn("requests: communication email failed"));

  revalidateRequestPages(requestId);
  return { status: "idle" as const };

  });
}

/** Called by the admin detail page on mount so client messages clear the inbox badge. */
export async function markStaffThreadRead(requestId: string): Promise<void> {
  return withAdminActionLog("markStaffThreadRead", async () => {
  if (!requestId) return;
  await requireStaff();
  const request = await db.serviceRequest.findFirst({ where: { id: requestId }, select: { id: true } });
  if (!request) return;
  await markMessagesRead(requestId, "staff");

  });
}
