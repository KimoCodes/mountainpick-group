"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { getTeamMemberById, teamMemberSlugExists } from "@/lib/team-members";
import {
  validateTeamMemberForm,
  type TeamMemberFormErrors,
  type TeamMemberFormValues,
} from "@/lib/team-member-validation";
import { saveUpload } from "@/lib/uploads";

export type AdminTeamMemberState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: TeamMemberFormErrors;
  values?: Partial<TeamMemberFormValues>;
};

function revalidateTeamPages(slug?: string) {
  revalidatePath("/team");
  revalidatePath("/team/[slug]", "page");
  if (slug) revalidatePath(`/team/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/team");
}

async function resolvePhoto(
  form: FormData,
  existingPhoto: string | null,
): Promise<{ ok: true; photoUrl: string | null } | { ok: false; error: string }> {
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    const saved = await saveUpload(file, "image", "team");
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, photoUrl: saved.url };
  }
  if (form.get("removePhoto") === "on") return { ok: true, photoUrl: null };
  return { ok: true, photoUrl: existingPhoto };
}

export async function createTeamMember(
  _prev: AdminTeamMemberState,
  form: FormData,
): Promise<AdminTeamMemberState> {
  return withAdminActionLog("createTeamMember", async () => {
  await requireStaff();
  const result = validateTeamMemberForm(form);
  if (!result.ok) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      errors: result.errors,
      values: result.values,
    };
  }
  if (await teamMemberSlugExists(result.data.slug)) {
    return {
      status: "error",
      message: "That team member address is already in use.",
      errors: { slug: "This address is already in use." },
      values: result.data,
    };
  }
  const photo = await resolvePhoto(form, null);
  if (!photo.ok) return { status: "error", message: photo.error, values: result.data };

  const member = await db.teamMember.create({
    data: { ...result.data, photoUrl: photo.photoUrl },
  });
  revalidateTeamPages(member.slug);
  redirect(`/admin/team/${member.id}`);

  });
}

export async function updateTeamMember(
  id: string,
  _prev: AdminTeamMemberState,
  form: FormData,
): Promise<AdminTeamMemberState> {
  return withAdminActionLog("updateTeamMember", async () => {
  await requireStaff();
  const existing = await getTeamMemberById(id);
  if (!existing) return { status: "error", message: "This team member no longer exists." };

  const result = validateTeamMemberForm(form);
  if (!result.ok) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      errors: result.errors,
      values: result.values,
    };
  }
  if (await teamMemberSlugExists(result.data.slug, id)) {
    return {
      status: "error",
      message: "That team member address is already in use.",
      errors: { slug: "This address is already in use." },
      values: result.data,
    };
  }
  const photo = await resolvePhoto(form, existing.photoUrl);
  if (!photo.ok) return { status: "error", message: photo.error, values: result.data };

  await db.teamMember.update({
    where: { id },
    data: { ...result.data, photoUrl: photo.photoUrl },
  });
  revalidateTeamPages(result.data.slug);
  redirect(`/admin/team/${id}`);

  });
}

export async function toggleTeamMemberPublished(form: FormData): Promise<void> {
  return withAdminActionLog("toggleTeamMemberPublished", async () => {
  await requireStaff();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  const member = await db.teamMember.findUnique({
    where: { id },
    select: { id: true, slug: true, published: true },
  });
  if (!member) return;
  await db.teamMember.update({
    where: { id },
    data: { published: !member.published },
  });
  revalidateTeamPages(member.slug);

  });
}

export async function deleteTeamMember(form: FormData): Promise<void> {
  return withAdminActionLog("deleteTeamMember", async () => {
  await requireStaff();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  const member = await db.teamMember.findUnique({
    where: { id },
    select: { slug: true },
  });
  if (!member) return;
  await db.teamMember.delete({ where: { id } });
  revalidateTeamPages(member.slug);
  redirect("/admin/team");

  });
}
