/**
 * Saves admin-uploaded files into public/uploads/<scope>/ so they are served
 * by Next.js from 'self' (keeps the strict CSP intact — no external URLs).
 * Scope is "projects" by default and "listings" for buy & sell media.
 */
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
/** Per-form file counts — together with the byte caps above they bound a server-action body under the 100 MB limit in next.config.mjs. */
export const MAX_IMAGE_FILES = 8;
export const MAX_DOCUMENT_FILES = 5;

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
const DOCUMENT_EXTENSIONS = new Set(["pdf", "doc", "docx", "xls", "xlsx", "csv", "txt", "ppt", "pptx", "zip"]);

const ROOT = path.join(process.cwd(), "public", "uploads");
const DEFAULT_SCOPE = "projects";

export type UploadKind = "image" | "document";

export type SaveResult = { ok: true; url: string } | { ok: false; error: string };

function safeBaseName(original: string): string {
  const base = path.basename(original).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^[.-]+/, "").slice(0, 80);
  return base || "file";
}

function extensionOf(name: string): string {
  const ext = path.extname(name).slice(1).toLowerCase();
  return ext;
}

/** Persists one uploaded file and returns its public URL (/uploads/<scope>/...). */
export async function saveUpload(file: File, kind: UploadKind, scope: string = DEFAULT_SCOPE): Promise<SaveResult> {
  if (file.size === 0) return { ok: false, error: `"${file.name || "file"}" is empty.` };

  const name = safeBaseName(file.name);
  const ext = extensionOf(name);
  const safeScope = scope.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 40) || DEFAULT_SCOPE;
  const rootDir = path.join(ROOT, safeScope);

  if (kind === "image") {
    if (!IMAGE_TYPES.has(file.type)) {
      return { ok: false, error: `"${name}" is not a supported image (use JPEG, PNG, WebP, AVIF or GIF).` };
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: `"${name}" is larger than 5 MB.` };
    }
  } else {
    if (!DOCUMENT_EXTENSIONS.has(ext)) {
      return { ok: false, error: `"${name}" is not a supported document type.` };
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      return { ok: false, error: `"${name}" is larger than 10 MB.` };
    }
  }

  const unique = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}-${name}`;
  const dir = kind === "document" ? path.join(rootDir, "docs") : rootDir;
  const target = path.join(dir, unique);

  try {
    await mkdir(dir, { recursive: true });
    await writeFile(target, Buffer.from(await file.arrayBuffer()));
  } catch {
    return { ok: false, error: `"${name}" could not be saved. Please try again.` };
  }

  const base = `/uploads/${safeScope}`;
  const url = kind === "document" ? `${base}/docs/${unique}` : `${base}/${unique}`;
  return { ok: true, url };
}

/** Collects non-empty File entries from a FormData field. */
export function collectFiles(form: FormData, name: string): File[] {
  return form.getAll(name).filter((entry): entry is File => entry instanceof File && entry.size > 0);
}
