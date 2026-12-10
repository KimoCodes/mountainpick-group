"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";

function revalidateInbox() {
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  revalidatePath("/admin/listings");
}

export async function toggleInquiryRead(form: FormData): Promise<void> {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  if (!id) return;

  const inquiry = await db.listingInquiry.findUnique({ where: { id }, select: { id: true, read: true } });
  if (!inquiry) return;

  await db.listingInquiry.update({ where: { id }, data: { read: !inquiry.read } });
  revalidateInbox();
}

export async function deleteInquiry(form: FormData): Promise<void> {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  if (!id) return;

  const inquiry = await db.listingInquiry.findUnique({ where: { id }, select: { id: true } });
  if (!inquiry) return;

  await db.listingInquiry.delete({ where: { id } });
  revalidateInbox();
}
