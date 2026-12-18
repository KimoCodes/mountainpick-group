"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { getPartnerById, partnerSlugExists } from "@/lib/partners";
import { validatePartnerForm, type PartnerFormErrors, type PartnerFormValues } from "@/lib/partner-validation";
import { saveUpload } from "@/lib/uploads";

export type AdminPartnerState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: PartnerFormErrors;
  values?: Partial<PartnerFormValues>;
};

function revalidatePartnerPages(slug?: string) {
  revalidatePath("/partners");
  revalidatePath("/partners/[slug]", "page");
  if (slug) revalidatePath(`/partners/${slug}`);
  revalidatePath("/projects");
  revalidatePath("/admin");
  revalidatePath("/admin/partners");
}

function readProjectIds(form: FormData): string[] {
  const raw = form.getAll("projectIds");
  return raw.filter((v): v is string => typeof v === "string" && v.length > 0).slice(0, 50);
}

/** Saves a new logo upload, or clears/keeps the existing one. */
async function resolveLogo(
  form: FormData,
  existingLogo: string | null,
): Promise<{ ok: true; logoUrl: string | null } | { ok: false; error: string }> {
  const file = form.get("logo");
  if (file instanceof File && file.size > 0) {
    const saved = await saveUpload(file, "image", "partners");
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, logoUrl: saved.url };
  }
  if (form.get("removeLogo") === "on") return { ok: true, logoUrl: null };
  return { ok: true, logoUrl: existingLogo };
}

export async function createPartner(_prev: AdminPartnerState, form: FormData): Promise<AdminPartnerState> {
  return withAdminActionLog("createPartner", async () => {
  await requireStaff();

  const result = validatePartnerForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }
  const { data } = result;

  if (await partnerSlugExists(data.slug)) {
    return {
      status: "error",
      message: "That partner address is already in use. Choose a different one.",
      errors: { slug: "This address is already in use." },
      values: data,
    };
  }

  const logo = await resolveLogo(form, null);
  if (!logo.ok) return { status: "error", message: logo.error, values: data };

  const partner = await db.partner.create({
    data: {
      ...data,
      logoUrl: logo.logoUrl,
      projects: { connect: readProjectIds(form).map((id) => ({ id })) },
    },
  });

  revalidatePartnerPages(partner.slug);
  redirect(`/admin/partners/${partner.id}`);

  });
}

export async function updatePartner(id: string, _prev: AdminPartnerState, form: FormData): Promise<AdminPartnerState> {
  return withAdminActionLog("updatePartner", async () => {
  await requireStaff();

  const existing = await getPartnerById(id);
  if (!existing) return { status: "error", message: "This partner no longer exists." };

  const result = validatePartnerForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }
  const { data } = result;

  if (await partnerSlugExists(data.slug, id)) {
    return {
      status: "error",
      message: "That partner address is already in use. Choose a different one.",
      errors: { slug: "This address is already in use." },
      values: data,
    };
  }

  const logo = await resolveLogo(form, existing.logoUrl);
  if (!logo.ok) return { status: "error", message: logo.error, values: data };

  await db.partner.update({
    where: { id },
    data: {
      ...data,
      logoUrl: logo.logoUrl,
      projects: { set: readProjectIds(form).map((pid) => ({ id: pid })) },
    },
  });

  revalidatePartnerPages(data.slug);
  redirect(`/admin/partners/${id}`);

  });
}

const TOGGLE_FLAGS = ["published", "featured"] as const;
type ToggleFlag = (typeof TOGGLE_FLAGS)[number];

export async function togglePartnerFlag(form: FormData): Promise<void> {
  return withAdminActionLog("togglePartnerFlag", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  const flag = String(form.get("flag") ?? "") as ToggleFlag;
  if (!id || !TOGGLE_FLAGS.includes(flag)) return;

  const partner = await db.partner.findUnique({
    where: { id },
    select: { id: true, slug: true, published: true, featured: true },
  });
  if (!partner) return;

  await db.partner.update({ where: { id }, data: { [flag]: !partner[flag] } });
  revalidatePartnerPages(partner.slug);

  });
}

export async function deletePartner(form: FormData): Promise<void> {
  return withAdminActionLog("deletePartner", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  if (!id) return;

  const partner = await db.partner.findUnique({ where: { id }, select: { slug: true } });
  if (!partner) return;

  await db.partner.delete({ where: { id } });
  revalidatePartnerPages(partner.slug);
  redirect("/admin/partners");

  });
}
