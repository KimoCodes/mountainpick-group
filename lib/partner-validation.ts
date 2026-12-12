/**
 * Partner showcase terms, form validation and filter parsing.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */

export const PARTNER_LIMITS = {
  name: 100,
  slug: 80,
  category: 60,
  collaborationType: 80,
  description: 10_000,
  website: 300,
} as const;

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
    .slice(0, PARTNER_LIMITS.slug)
    .replace(/-+$/g, "");
  return base || "partner";
}

/** Websites must be absolute http(s) URLs with no whitespace. */
export function isValidWebsite(value: string): boolean {
  if (!/^https?:\/\/\S+$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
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

export type PartnerFormValues = {
  name: string;
  slug: string;
  website: string;
  category: string;
  collaborationType: string;
  description: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
};

export type PartnerFormErrors = Partial<Record<keyof PartnerFormValues, string>>;

export type PartnerFormResult =
  | { ok: true; data: PartnerFormValues }
  | { ok: false; errors: PartnerFormErrors; values: PartnerFormValues };

export function validatePartnerForm(form: FormData): PartnerFormResult {
  const name = clean(form.get("name"), PARTNER_LIMITS.name);
  const rawSlug = clean(form.get("slug"), PARTNER_LIMITS.slug).toLowerCase();
  const slug = rawSlug || slugify(name);
  const website = clean(form.get("website"), PARTNER_LIMITS.website);
  const category = clean(form.get("category"), PARTNER_LIMITS.category);
  const collaborationType = clean(form.get("collaborationType"), PARTNER_LIMITS.collaborationType);
  const description = clean(form.get("description"), PARTNER_LIMITS.description, true);
  const sortOrderRaw = clean(form.get("sortOrder"), 6);
  const sortOrder = Number(sortOrderRaw === "" ? 0 : sortOrderRaw);

  const values: PartnerFormValues = {
    name,
    slug,
    website,
    category,
    collaborationType,
    description,
    sortOrder: Number.isFinite(sortOrder) ? Math.min(Math.max(Math.trunc(sortOrder), 0), 9999) : 0,
    featured: checked(form, "featured"),
    published: checked(form, "published"),
  };

  const errors: PartnerFormErrors = {};
  if (name.length < 2) errors.name = "Enter a partner name of at least 2 characters.";
  if (!SLUG_RE.test(slug)) errors.slug = "Use lowercase letters, numbers and single hyphens only (for example, acme-logistics).";
  if (category.length < 2) errors.category = "Enter a category.";
  else if (!CATEGORY_RE.test(category)) errors.category = "Use letters, numbers, spaces and basic punctuation only.";
  if (description.length < 20) errors.description = "Enter a description of at least 20 characters.";
  if (website && !isValidWebsite(website)) errors.website = "Enter a full website address starting with http:// or https://.";

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}

export type PartnerFilters = {
  q: string;
  category: string | null;
  featured: boolean;
};

const EMPTY_FILTERS: PartnerFilters = { q: "", category: null, featured: false };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

/** Normalises raw searchParams from the public partners page into safe filter values. */
export function parsePartnerFilters(sp: Record<string, string | string[] | undefined> | undefined): PartnerFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const q = first(sp.q).trim().slice(0, 100);
  const category = first(sp.category).trim().slice(0, PARTNER_LIMITS.category);
  return {
    q,
    category: category || null,
    featured: first(sp.featured) === "1",
  };
}

export function hasActivePartnerFilters(filters: PartnerFilters): boolean {
  return Boolean(filters.q || filters.category || filters.featured);
}
