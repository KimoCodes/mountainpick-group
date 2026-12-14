"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { STAFF_ROLES } from "@/lib/roles";
import { isInquiryStatus, isInquiryType, type InquiryStatus, type InquiryType } from "@/lib/inquiry-workflow";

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
  await requireStaff();

  const target = readTarget(form);
  if (!target) return;

  const read = await getReadFlag(target.type, target.id);
  if (read === null) return;

  await patchInquiry(target.type, target.id, { read: !read });
  revalidateInbox(target.type, target.id);
}

export async function setInquiryStatus(form: FormData): Promise<void> {
  await requireStaff();

  const target = readTarget(form);
  const status = String(form.get("status") ?? "");
  if (!target || !isInquiryStatus(status)) return;

  await patchInquiry(target.type, target.id, { status });
  revalidateInbox(target.type, target.id);
}

export async function assignInquiry(form: FormData): Promise<void> {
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
}

export async function setFollowUp(form: FormData): Promise<void> {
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
}

export async function addInquiryNote(form: FormData): Promise<void> {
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
}

export async function deleteInquiry(form: FormData): Promise<void> {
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
}
