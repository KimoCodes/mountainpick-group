"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/admin-auth";
import { createNotification } from "@/lib/notifications";
import { rateLimit } from "@/lib/rate-limit";
import { collectFiles, MAX_DOCUMENT_FILES, saveUpload } from "@/lib/uploads";
import { isCollaborator } from "@/lib/collaboration";
import {
  AGREEMENT_TEXT,
  validateChatMessageForm,
  validateCollabProjectForm,
} from "@/lib/collab-validation";
import { sendCommunicationEmail } from "@/lib/email";

export type CollabProjectState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Partial<Record<"title" | "summary" | "description" | "roles" | "skills" | "terms" | "termsNote", string>>;
  values?: {
    title?: string;
    summary?: string;
    description?: string;
    roles?: string[];
    skills?: string[];
    terms?: string;
    termsNote?: string;
  };
};

async function ownedProject(id: string, userId: string) {
  if (!id) return null;
  return db.collaborationProject.findFirst({
    where: { id, ownerId: userId },
    select: { id: true, ownerId: true, title: true, open: true },
  });
}

/** Creates a collaboration project (developer accounts only). */
export async function createCollabProject(_prev: CollabProjectState, form: FormData): Promise<CollabProjectState> {
  const session = await requireRole("developer");

  const limit = rateLimit(`collab-create:${session.user.id}`, 10, 60 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Project limit reached. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const result = validateCollabProjectForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  // Optional link to one of the developer's own marketplace listings.
  const listingIdRaw = String(form.get("listingId") ?? "");
  let listingId: string | null = null;
  if (listingIdRaw) {
    const listing = await db.listing.findFirst({
      where: { id: listingIdRaw, submitterId: session.user.id },
      select: { id: true },
    });
    listingId = listing?.id ?? null;
  }

  let projectId = "";
  try {
    const project = await db.collaborationProject.create({
      data: {
        ownerId: session.user.id,
        listingId,
        title: result.data.title,
        summary: result.data.summary,
        description: result.data.description,
        rolesNeeded: result.data.roles,
        skillsNeeded: result.data.skills,
        terms: result.data.terms,
        termsNote: result.data.termsNote || null,
        open: true,
      },
      select: { id: true },
    });
    projectId = project.id;
  } catch {
    return { status: "error", message: "Your project could not be created. Please try again shortly.", values: result.data };
  }

  revalidatePath("/collaboration");
  revalidatePath("/dashboard/collaboration");
  redirect(`/dashboard/collaboration/${projectId}`);
}

/** Updates an owned collaboration project. */
export async function updateCollabProject(_prev: CollabProjectState, form: FormData): Promise<CollabProjectState> {
  const session = await requireRole("developer");
  const id = String(form.get("id") ?? "");
  const project = await ownedProject(id, session.user.id);
  if (!project) return { status: "error", message: "Project not found." };

  const result = validateCollabProjectForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  try {
    await db.collaborationProject.update({
      where: { id },
      data: {
        title: result.data.title,
        summary: result.data.summary,
        description: result.data.description,
        rolesNeeded: result.data.roles,
        skillsNeeded: result.data.skills,
        terms: result.data.terms,
        termsNote: result.data.termsNote || null,
      },
    });
  } catch {
    return { status: "error", message: "Your project could not be saved. Please try again shortly.", values: result.data };
  }

  revalidatePath("/collaboration");
  revalidatePath(`/collaboration/${id}`);
  revalidatePath("/dashboard/collaboration");
  revalidatePath(`/dashboard/collaboration/${id}`);
  return { status: "success", message: "Project saved." };
}

/** Toggles the public open/closed flag (owner only). */
export async function setCollabProjectOpen(form: FormData): Promise<void> {
  const session = await requireRole("developer");
  const id = String(form.get("id") ?? "");
  const project = await ownedProject(id, session.user.id);
  if (!project) return;

  await db.collaborationProject.update({ where: { id }, data: { open: !project.open } });
  revalidatePath("/collaboration");
  revalidatePath(`/collaboration/${id}`);
  revalidatePath("/dashboard/collaboration");
  revalidatePath(`/dashboard/collaboration/${id}`);
}

async function settleRequest(form: FormData, status: "ACCEPTED" | "DECLINED"): Promise<void> {
  const session = await requireRole("developer");
  const requestId = String(form.get("requestId") ?? "");
  if (!requestId) return;

  const request = await db.collaborationRequest.findUnique({
    where: { id: requestId },
    select: {
      id: true,
      status: true,
      projectId: true,
      requesterId: true,
      project: { select: { id: true, ownerId: true, title: true } },
      requester: { select: { name: true, email: true } },
    },
  });
  if (!request || request.project.ownerId !== session.user.id || request.status !== "PENDING") return;

  if (status === "ACCEPTED") {
    await db.$transaction([
      db.collaborationRequest.update({ where: { id: requestId }, data: { status } }),
      db.collaborator.upsert({
        where: { projectId_userId: { projectId: request.projectId, userId: request.requesterId } },
        create: { projectId: request.projectId, userId: request.requesterId },
        update: {},
      }),
    ]);
  } else {
    await db.collaborationRequest.update({ where: { id: requestId }, data: { status } });
  }

  await createNotification({
    userId: request.requesterId,
    type: "collaboration",
    title: status === "ACCEPTED" ? "Collaboration request accepted" : "Collaboration request declined",
    body:
      status === "ACCEPTED"
        ? `You can now collaborate on "${request.project.title}".`
        : `The owner declined your request for "${request.project.title}".`,
    href: `/collaboration/${request.project.id}`,
  });

  void sendCommunicationEmail({
    to: request.requester.email,
    name: request.requester.name,
    subject: status === "ACCEPTED" ? "Collaboration request accepted" : "Collaboration request declined",
    eyebrow: "Collaboration update",
    messageLabel: "Decision",
    message:
      status === "ACCEPTED"
        ? `You can now collaborate on "${request.project.title}".`
        : `The owner declined your request for "${request.project.title}".`,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/collaboration/${request.project.id}`,
    trackLabel: "Open collaboration",
    eventType: "collaboration_request_status",
    sourceId: requestId,
  }).catch(() => console.warn("collaboration: decision email failed"));

  revalidatePath(`/dashboard/collaboration/${request.project.id}`);
  revalidatePath(`/collaboration/${request.project.id}`);
}

/** Owner accepts a pending join request → collaborator. */
export async function acceptCollabRequest(form: FormData): Promise<void> {
  await settleRequest(form, "ACCEPTED");
}

/** Owner declines a pending join request. */
export async function declineCollabRequest(form: FormData): Promise<void> {
  await settleRequest(form, "DECLINED");
}

/** Owner removes a collaborator (ends their access to files and discussion). */
export async function removeCollaborator(form: FormData): Promise<void> {
  const session = await requireRole("developer");
  const projectId = String(form.get("projectId") ?? "");
  const userId = String(form.get("userId") ?? "");
  const project = await ownedProject(projectId, session.user.id);
  if (!project || !userId || userId === session.user.id) return;

  await db.collaborator.deleteMany({ where: { projectId, userId } });
  await createNotification({
    userId,
    type: "collaboration",
    title: "Removed from a collaboration project",
    body: `You were removed from "${project.title}" by the project owner.`,
    href: `/collaboration/${projectId}`,
  });

  const removedUser = await db.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true },
  });
  if (removedUser) {
    void sendCommunicationEmail({
      to: removedUser.email,
      name: removedUser.name,
      subject: "Removed from a collaboration project",
      eyebrow: "Collaboration update",
      messageLabel: "Update",
      message: `You were removed from "${project.title}" by the project owner.`,
      trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/collaboration/${projectId}`,
      trackLabel: "Open collaboration",
      eventType: "collaboration_removed",
      sourceId: projectId,
    }).catch(() => console.warn("collaboration: removal email failed"));
  }

  revalidatePath(`/dashboard/collaboration/${projectId}`);
  revalidatePath(`/collaboration/${projectId}`);
}

/** Owner uploads private project files (visible to agreed collaborators). */
export async function uploadProjectFile(form: FormData): Promise<void> {
  const session = await requireRole("developer");
  const projectId = String(form.get("projectId") ?? "");
  const project = await ownedProject(projectId, session.user.id);
  if (!project) return;

  const files = collectFiles(form, "files");
  if (files.length === 0 || files.length > MAX_DOCUMENT_FILES) return;

  for (const file of files) {
    const saved = await saveUpload(file, "document", "collab");
    if (!saved.ok) continue;
    await db.projectFile.create({
      data: {
        projectId,
        uploaderId: session.user.id,
        url: saved.url,
        fileName: (file.name || "file").slice(0, 120),
      },
    });
  }

  revalidatePath(`/dashboard/collaboration/${projectId}`);
  revalidatePath(`/collaboration/${projectId}`);
}

/** Owner deletes a private project file. */
export async function removeProjectFile(form: FormData): Promise<void> {
  const session = await requireRole("developer");
  const projectId = String(form.get("projectId") ?? "");
  const fileId = String(form.get("fileId") ?? "");
  const project = await ownedProject(projectId, session.user.id);
  if (!project || !fileId) return;

  await db.projectFile.deleteMany({ where: { id: fileId, projectId } });
  revalidatePath(`/dashboard/collaboration/${projectId}`);
  revalidatePath(`/collaboration/${projectId}`);
}

/**
 * Collaborator signs the recorded agreement (ownership / confidentiality /
 * revenue share) — required before private files become visible to them.
 */
export async function signProjectAgreement(form: FormData): Promise<void> {
  const session = await requireRole("developer");
  const projectId = String(form.get("projectId") ?? "");
  if (!projectId) return;

  const member = await isCollaborator(projectId, session.user.id);
  if (!member) return;

  await db.projectAgreement.upsert({
    where: { projectId_userId: { projectId, userId: session.user.id } },
    create: { projectId, userId: session.user.id, text: AGREEMENT_TEXT },
    update: { text: AGREEMENT_TEXT },
  });

  revalidatePath(`/collaboration/${projectId}`);
}

export type ProjectMessageState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: { body?: string };
  values?: { body?: string };
};

/** Posts to a project's group thread (owner + collaborators only). */
export async function postProjectMessage(_prev: ProjectMessageState, form: FormData): Promise<ProjectMessageState> {
  const session = await requireRole("developer");
  const projectId = String(form.get("projectId") ?? "");
  const project = await db.collaborationProject.findUnique({
    where: { id: projectId },
    select: { id: true, ownerId: true, title: true },
  });
  if (!project) return { status: "error", message: "Project not found." };

  const member = project.ownerId === session.user.id || (await isCollaborator(projectId, session.user.id));
  if (!member) return { status: "error", message: "Only the owner and collaborators can post here." };

  const result = validateChatMessageForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  let projectMessageId = "";
  try {
    const projectMessage = await db.projectMessage.create({
      data: { projectId, senderId: session.user.id, body: result.data.body },
      select: { id: true },
    });
    projectMessageId = projectMessage.id;
  } catch {
    return { status: "error", message: "Your message could not be posted. Please try again shortly.", values: result.data };
  }

  // Notify the other members (owner + collaborators except the sender).
  try {
    const memberIds = await db.collaborator.findMany({
      where: { projectId },
      select: { userId: true },
    });
    const recipients = new Set<string>(memberIds.map((m) => m.userId));
    recipients.add(project.ownerId);
    recipients.delete(session.user.id);
    const recipientUsers = await db.user.findMany({
      where: { id: { in: [...recipients] } },
      select: { id: true, name: true, email: true },
    });
    await Promise.all(
      recipientUsers.map((recipient) =>
        createNotification({
          userId: recipient.id,
          type: "message",
          title: `New message on "${project.title}"`,
          body: `${session.user.name}: ${result.data.body.slice(0, 120)}`,
          href: `/collaboration/${projectId}`,
        }),
      ),
    );
    for (const recipient of recipientUsers) {
      void sendCommunicationEmail({
        to: recipient.email,
        name: recipient.name,
        subject: `New message on "${project.title}"`,
        eyebrow: "Collaboration message",
        messageLabel: "Message",
        message: result.data.body,
        trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/collaboration/${projectId}`,
        trackLabel: "Open collaboration",
        eventType: "collaboration_message",
        sourceId: projectMessageId,
      }).catch(() => console.warn("collaboration: communication email failed"));
    }
  } catch (err) {
    console.warn("collaboration: project message notification fan-out failed", err);
  }

  revalidatePath(`/collaboration/${projectId}`);
  revalidatePath(`/dashboard/collaboration/${projectId}`);
  return { status: "success" };
}
