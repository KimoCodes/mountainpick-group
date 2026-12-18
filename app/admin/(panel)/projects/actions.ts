"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { getProjectById, slugExists } from "@/lib/projects";
import { validateProjectForm, type ProjectFormErrors, type ProjectFormValues } from "@/lib/project-validation";
import { collectFiles, MAX_DOCUMENT_FILES, MAX_IMAGE_FILES, saveUpload } from "@/lib/uploads";

export type AdminProjectState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: ProjectFormErrors;
  values?: Partial<ProjectFormValues>;
};

function revalidateProjectPages(slug?: string) {
  revalidatePath("/projects");
  revalidatePath("/projects/[slug]", "page");
  if (slug) revalidatePath(`/projects/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
}

async function handleUploads(
  form: FormData,
  title: string,
  existingImageCount: number,
): Promise<
  | { ok: true; coverImage: string | null; images: { url: string; alt: string; sortOrder: number }[]; documents: { title: string; url: string; fileType: string | null; sortOrder: number }[] }
  | { ok: false; error: string }
> {
  const images: { url: string; alt: string; sortOrder: number }[] = [];
  const documents: { title: string; url: string; fileType: string | null; sortOrder: number }[] = [];

  const cover = collectFiles(form, "cover")[0];
  const gallery = collectFiles(form, "images");
  if ((cover ? 1 : 0) + gallery.length > MAX_IMAGE_FILES) {
    return { ok: false, error: `A project can include at most ${MAX_IMAGE_FILES} images (cover included).` };
  }
  const docs = collectFiles(form, "documents");
  if (docs.length > MAX_DOCUMENT_FILES) {
    return { ok: false, error: `A project can include at most ${MAX_DOCUMENT_FILES} documents.` };
  }

  let coverImage: string | null = null;
  if (cover) {
    const saved = await saveUpload(cover, "image");
    if (!saved.ok) return { ok: false, error: saved.error };
    coverImage = saved.url;
    images.push({ url: saved.url, alt: `${title} cover image`, sortOrder: 0 });
  }

  let sortOrder = existingImageCount + (cover ? 1 : 0);
  for (const file of gallery) {
    const saved = await saveUpload(file, "image");
    if (!saved.ok) return { ok: false, error: saved.error };
    images.push({ url: saved.url, alt: `${title} image`, sortOrder: sortOrder++ });
  }

  sortOrder = 0;
  for (const file of docs) {
    const saved = await saveUpload(file, "document");
    if (!saved.ok) return { ok: false, error: saved.error };
    const dot = file.name.lastIndexOf(".");
    documents.push({
      title: (dot > 0 ? file.name.slice(0, dot) : file.name).slice(0, 120),
      url: saved.url,
      fileType: dot > 0 ? file.name.slice(dot + 1).toLowerCase().slice(0, 10) : null,
      sortOrder: sortOrder++,
    });
  }

  return { ok: true, coverImage, images, documents };
}

export async function createProject(_prev: AdminProjectState, form: FormData): Promise<AdminProjectState> {
  return withAdminActionLog("createProject", async () => {
  await requireStaff();

  const result = validateProjectForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }
  const { data } = result;

  if (await slugExists(data.slug)) {
    return {
      status: "error",
      message: "That project address is already in use. Choose a different one.",
      errors: { slug: "This address is already in use." },
      values: data,
    };
  }

  const uploads = await handleUploads(form, data.title, 0);
  if (!uploads.ok) return { status: "error", message: uploads.error, values: data };

  const project = await db.project.create({
    data: {
      ...data,
      coverImage: uploads.coverImage,
      images: { create: uploads.images },
      documents: { create: uploads.documents },
    },
  });

  revalidateProjectPages(project.slug);
  redirect(`/admin/projects/${project.id}`);

  });
}

export async function updateProject(id: string, _prev: AdminProjectState, form: FormData): Promise<AdminProjectState> {
  return withAdminActionLog("updateProject", async () => {
  await requireStaff();

  const existing = await getProjectById(id);
  if (!existing) return { status: "error", message: "This project no longer exists." };

  const result = validateProjectForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }
  const { data } = result;

  if (await slugExists(data.slug, id)) {
    return {
      status: "error",
      message: "That project address is already in use. Choose a different one.",
      errors: { slug: "This address is already in use." },
      values: data,
    };
  }

  const uploads = await handleUploads(form, data.title, existing.images.length);
  if (!uploads.ok) return { status: "error", message: uploads.error, values: data };

  const removedImageIds = existing.images
    .filter((img) => form.get(`removeImage_${img.id}`) === "on")
    .map((img) => img.id);
  const removedDocumentIds = existing.documents
    .filter((doc) => form.get(`removeDocument_${doc.id}`) === "on")
    .map((doc) => doc.id);

  // Keep the existing cover unless it was removed or a new one was uploaded.
  const coverRemoved = existing.coverImage ? removedImageIds.some((imgId) => existing.images.find((i) => i.id === imgId)?.url === existing.coverImage) : false;
  const coverImage = uploads.coverImage ?? (coverRemoved ? null : existing.coverImage);

  const imageWrite =
    removedImageIds.length > 0 || uploads.images.length > 0
      ? {
          ...(removedImageIds.length > 0 ? { deleteMany: { id: { in: removedImageIds } } } : {}),
          ...(uploads.images.length > 0 ? { create: uploads.images } : {}),
        }
      : undefined;
  const documentWrite =
    removedDocumentIds.length > 0 || uploads.documents.length > 0
      ? {
          ...(removedDocumentIds.length > 0 ? { deleteMany: { id: { in: removedDocumentIds } } } : {}),
          ...(uploads.documents.length > 0 ? { create: uploads.documents } : {}),
        }
      : undefined;

  await db.project.update({
    where: { id },
    data: {
      ...data,
      coverImage,
      ...(imageWrite ? { images: imageWrite } : {}),
      ...(documentWrite ? { documents: documentWrite } : {}),
    },
  });

  revalidateProjectPages(data.slug);
  redirect(`/admin/projects/${id}`);

  });
}

const TOGGLE_FLAGS = ["published", "archived", "featured"] as const;
type ToggleFlag = (typeof TOGGLE_FLAGS)[number];

export async function toggleProjectFlag(form: FormData): Promise<void> {
  return withAdminActionLog("toggleProjectFlag", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  const flag = String(form.get("flag") ?? "") as ToggleFlag;
  if (!id || !TOGGLE_FLAGS.includes(flag)) return;

  const project = await db.project.findUnique({ where: { id }, select: { id: true, slug: true, published: true, archived: true, featured: true } });
  if (!project) return;

  await db.project.update({ where: { id }, data: { [flag]: !project[flag] } });
  revalidateProjectPages(project.slug);

  });
}

export async function deleteProject(form: FormData): Promise<void> {
  return withAdminActionLog("deleteProject", async () => {
  await requireStaff();

  const id = String(form.get("id") ?? "");
  if (!id) return;

  const project = await db.project.findUnique({ where: { id }, select: { slug: true } });
  if (!project) return;

  await db.project.delete({ where: { id } });
  revalidateProjectPages(project.slug);
  redirect("/admin/projects");

  });
}
