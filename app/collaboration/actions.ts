"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireUser } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { rateLimit } from "@/lib/rate-limit";
import { isBlockedBetween } from "@/lib/collaboration";
import { validateCollabRequestForm, validateReportForm } from "@/lib/collab-validation";
import { notifyAdminEvent } from "@/lib/admin-notifications";
import { sendCommunicationEmail } from "@/lib/email";

const REPORT_TARGET_TYPES = ["user", "project", "direct", "project-message"] as const;

export type CollabRequestState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: { message?: string };
  values?: { message?: string };
};

/** A developer asks to join an open collaboration project. */
export async function submitCollaborationRequest(
  _prev: CollabRequestState,
  form: FormData,
): Promise<CollabRequestState> {
  const session = await requireRole("developer");

  const limit = rateLimit(`collab-req:${session.user.id}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many requests. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const projectId = String(form.get("projectId") ?? "");
  const project = await db.collaborationProject.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      ownerId: true,
      title: true,
      open: true,
      owner: { select: { name: true, email: true } },
    },
  });
  if (!project || !project.open) {
    return { status: "error", message: "This collaboration project is no longer open for requests." };
  }
  if (project.ownerId === session.user.id) {
    return { status: "error", message: "You already own this project." };
  }
  if (await isBlockedBetween(session.user.id, project.ownerId)) {
    return { status: "error", message: "You cannot send a request for this project." };
  }

  const result = validateCollabRequestForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  try {
    const existing = await db.collaborationRequest.findUnique({
      where: { projectId_requesterId: { projectId, requesterId: session.user.id } },
      select: { id: true, status: true },
    });
    if (existing) {
      if (existing.status === "PENDING") {
        return { status: "error", message: "You already have a pending request for this project." };
      }
      // Re-request after a decline or after leaving: reset to pending.
      await db.collaborationRequest.update({
        where: { id: existing.id },
        data: { message: result.data.message, status: "PENDING" },
      });
    } else {
      await db.collaborationRequest.create({
        data: { projectId, requesterId: session.user.id, message: result.data.message },
      });
    }
  } catch {
    return { status: "error", message: "Your request could not be sent. Please try again shortly.", values: result.data };
  }

  await createNotification({
    userId: project.ownerId,
    type: "collaboration",
    title: "New collaboration request",
    body: `${session.user.name} asked to collaborate on "${project.title}".`,
    href: `/dashboard/collaboration/${project.id}`,
  });

  void sendCommunicationEmail({
    to: project.owner.email,
    name: project.owner.name,
    subject: `New collaboration request: ${project.title}`,
    eyebrow: "Collaboration request",
    messageLabel: "Message",
    message: `${session.user.name} asked to collaborate on "${project.title}".\n\n${result.data.message}`,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/collaboration/${project.id}`,
    trackLabel: "Open collaboration",
    eventType: "collaboration_request",
    sourceId: project.id,
  }).catch(() => console.warn("collaboration: request email failed"));

  revalidatePath(`/collaboration/${projectId}`);
  revalidatePath("/dashboard/collaboration");
  return { status: "success", message: "Your request has been sent to the project owner." };
}

export type ReportState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: { reason?: string; details?: string };
  values?: { reason?: string; details?: string };
};

/** Files a moderation report against a user, project or message. */
export async function reportTarget(_prev: ReportState, form: FormData): Promise<ReportState> {
  const session = await requireUser();

  const limit = rateLimit(`report:${session.user.id}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many reports. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const targetType = String(form.get("targetType") ?? "");
  const targetId = String(form.get("targetId") ?? "");
  if (!(REPORT_TARGET_TYPES as readonly string[]).includes(targetType) || !targetId) {
    return { status: "error", message: "That item can no longer be reported." };
  }

  const result = validateReportForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  try {
    const report = await db.report.create({
      data: {
        reporterId: session.user.id,
        targetType,
        targetId,
        reason: result.data.reason,
        details: result.data.details,
      },
      select: { id: true },
    });
    void notifyAdminEvent({
      type: "moderation_report",
      actor: `${session.user.name} <${session.user.email}>`,
      details: {
        "Target type": targetType,
        "Target ID": targetId,
        Reason: result.data.reason,
        Details: result.data.details || "Not provided",
      },
      href: `/admin/reports/${report.id}`,
      sourceId: report.id,
    });
  } catch {
    return { status: "error", message: "Your report could not be filed. Please try again shortly.", values: result.data };
  }

  revalidatePath("/admin/reports");
  return { status: "success", message: "Thanks — our team will review this report." };
}

/** Blocks a user (stops DMs and collaboration requests in both directions). */
export async function blockUser(form: FormData): Promise<void> {
  const session = await requireUser();
  const blockedId = String(form.get("blockedId") ?? "");
  if (!blockedId || blockedId === session.user.id) return;

  const target = await db.user.findUnique({ where: { id: blockedId }, select: { id: true } });
  if (!target) return;

  await db.block.upsert({
    where: { blockerId_blockedId: { blockerId: session.user.id, blockedId } },
    create: { blockerId: session.user.id, blockedId },
    update: {},
  });

  revalidatePath("/dashboard/messages");
  revalidatePath("/developers/[userId]", "page");
  revalidatePath("/collaboration/[id]", "page");
}

/** Removes a previous block. */
export async function unblockUser(form: FormData): Promise<void> {
  const session = await requireUser();
  const blockedId = String(form.get("blockedId") ?? "");
  if (!blockedId) return;

  await db.block.deleteMany({ where: { blockerId: session.user.id, blockedId } });
  revalidatePath("/dashboard/messages");
  revalidatePath("/developers/[userId]", "page");
}
