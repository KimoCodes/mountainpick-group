/**
 * Project portfolio terms, form validation and filter parsing.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */

export const PROJECT_STATUSES = ["ONGOING", "IN_PROGRESS", "AVAILABLE", "SOLD", "COMPLETED"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  ONGOING: "Ongoing",
  IN_PROGRESS: "In progress",
  AVAILABLE: "Available",
  SOLD: "Sold",
  COMPLETED: "Completed",
};

/** What each status means to visitors, shown as a legend and on detail pages. */
export const PROJECT_STATUS_MEANINGS: Record<ProjectStatus, string> = {
  ONGOING: "Currently being executed or managed by Mountainpick Africa.",
  IN_PROGRESS: "Under development, implementation or another stage of execution.",
  AVAILABLE: "Available for purchase, investment or acquisition.",
  SOLD: "Successfully sold or transferred.",
  COMPLETED: "Successfully delivered or finalised.",
};

export function isProjectStatus(value: string): value is ProjectStatus {
  return (PROJECT_STATUSES as readonly string[]).includes(value);
}

export type ProjectFormValues = {
  title: string;
  slug: string;
  category: string;
  status: ProjectStatus;
  location: string;
  summary: string;
  description: string;
  opportunities: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
  archived: boolean;
};

export type ProjectFormErrors = Partial<Record<keyof ProjectFormValues, string>>;

export type ProjectFormResult =
  | { ok: true; data: ProjectFormValues }
  | { ok: false; errors: ProjectFormErrors; values: ProjectFormValues };

const LIMITS = { title: 120, slug: 80, category: 60, location: 120, summary: 300, description: 20_000, opportunities: 5_000 } as const;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORY_RE = /^[\p{L}\p{N}][\p{L}\p{N} &+()'-]*$/u;

/** URL-safe slug: accents stripped, punctuation collapsed, capped length. */
export function slugify(input: string): string {
  const base = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, "");
  return base || "project";
}

function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let v = value.normalize("NFC").replace(/\r\n?/g, "\n");
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return v.trim().slice(0, max);
}

function checked(form: FormData, name: string): boolean {
  return form.get(name) === "on";
}

export function validateProjectForm(form: FormData): ProjectFormResult {
  const title = clean(form.get("title"), LIMITS.title);
  const rawSlug = clean(form.get("slug"), LIMITS.slug).toLowerCase();
  const slug = rawSlug || slugify(title);
  const category = clean(form.get("category"), LIMITS.category);
  const statusRaw = clean(form.get("status"), 30);
  const location = clean(form.get("location"), LIMITS.location);
  const summary = clean(form.get("summary"), LIMITS.summary, true);
  const description = clean(form.get("description"), LIMITS.description, true);
  const opportunities = clean(form.get("opportunities"), LIMITS.opportunities, true);
  const sortOrderRaw = clean(form.get("sortOrder"), 6);
  const sortOrder = Number(sortOrderRaw === "" ? 0 : sortOrderRaw);

  const values: ProjectFormValues = {
    title,
    slug,
    category,
    status: (isProjectStatus(statusRaw) ? statusRaw : "ONGOING") as ProjectStatus,
    location,
    summary,
    description,
    opportunities,
    sortOrder: Number.isFinite(sortOrder) ? Math.min(Math.max(Math.trunc(sortOrder), 0), 9999) : 0,
    featured: checked(form, "featured"),
    published: checked(form, "published"),
    archived: checked(form, "archived"),
  };

  const errors: ProjectFormErrors = {};
  if (title.length < 3) errors.title = "Enter a title of at least 3 characters.";
  if (!SLUG_RE.test(slug)) errors.slug = "Use lowercase letters, numbers and single hyphens only (for example, solar-park-kigali).";
  if (category.length < 2) errors.category = "Enter a category.";
  else if (!CATEGORY_RE.test(category)) errors.category = "Use letters, numbers, spaces and basic punctuation only.";
  if (!isProjectStatus(statusRaw)) errors.status = "Select a project status.";
  if (summary.length < 10) errors.summary = "Enter a short summary of at least 10 characters.";
  if (description.length < 20) errors.description = "Enter a description of at least 20 characters.";

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}

export type ProjectFilters = {
  q: string;
  status: ProjectStatus | null;
  category: string | null;
  featured: boolean;
};

const EMPTY_FILTERS: ProjectFilters = { q: "", status: null, category: null, featured: false };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

/** Normalises raw searchParams from the listing page into safe filter values. */
export function parseProjectFilters(sp: Record<string, string | string[] | undefined> | undefined): ProjectFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const q = first(sp.q).trim().slice(0, 100);
  const statusRaw = first(sp.status).trim();
  const category = first(sp.category).trim().slice(0, LIMITS.category);
  return {
    q,
    status: isProjectStatus(statusRaw) ? statusRaw : null,
    category: category || null,
    featured: first(sp.featured) === "1",
  };
}

export function hasActiveFilters(filters: ProjectFilters): boolean {
  return Boolean(filters.q || filters.status || filters.category || filters.featured);
}
