/**
 * Buy & sell terms, form validation, filters and price formatting.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */

export const LISTING_CONDITIONS = ["NEW", "LIKE_NEW", "USED", "REFURBISHED"] as const;
export type ListingCondition = (typeof LISTING_CONDITIONS)[number];

export const LISTING_CATEGORIES = ["Businesses and projects", "Software and programs"] as const;
export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export const LISTING_POLICY_NOTICE =
  "Only businesses, projects, software and programs may be sold on this platform. All other listings will be removed.";

export function isListingCategory(value: string): value is ListingCategory {
  return (LISTING_CATEGORIES as readonly string[]).includes(value);
}

export const LISTING_CONDITION_LABELS: Record<ListingCondition, string> = {
  NEW: "New",
  LIKE_NEW: "Like new",
  USED: "Used",
  REFURBISHED: "Refurbished",
};

/** What each condition means to buyers, shown as a legend and on detail pages. */
export const LISTING_CONDITION_MEANINGS: Record<ListingCondition, string> = {
  NEW: "Unused, in original packaging with full warranty where applicable.",
  LIKE_NEW: "Barely used, no visible wear and working as new.",
  USED: "Previously used with normal signs of wear, fully functional.",
  REFURBISHED: "Restored to working order, may show cosmetic signs of prior use.",
};

export const LISTING_STATUSES = ["ACTIVE", "SOLD"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  ACTIVE: "Available",
  SOLD: "Sold",
};

export const LISTING_KINDS = ["CLASSIFIED", "PRODUCT"] as const;
export type ListingKind = (typeof LISTING_KINDS)[number];

export const LISTING_KIND_LABELS: Record<ListingKind, string> = {
  CLASSIFIED: "Classified",
  PRODUCT: "Product",
};

export const CURRENCIES = ["USD", "EUR", "RWF"] as const;
export type Currency = (typeof CURRENCIES)[number];

export function isListingCondition(value: string): value is ListingCondition {
  return (LISTING_CONDITIONS as readonly string[]).includes(value);
}

export function isListingStatus(value: string): value is ListingStatus {
  return (LISTING_STATUSES as readonly string[]).includes(value);
}

export function isListingKind(value: string): value is ListingKind {
  return (LISTING_KINDS as readonly string[]).includes(value);
}

export function isCurrency(value: string): value is Currency {
  return (CURRENCIES as readonly string[]).includes(value);
}

export type ListingFormValues = {
  title: string;
  slug: string;
  category: string;
  status: ListingStatus;
  condition: ListingCondition;
  kind: ListingKind;
  /** Product demo link — must be a full http(s) URL when set. */
  demoUrl: string;
  licenseTerms: string;
  version: string;
  /** Raw amount as typed, e.g. "1500.50". Empty string = no price (on request). */
  price: string;
  currency: Currency;
  quantity: string;
  location: string;
  summary: string;
  description: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
  archived: boolean;
};

export type ListingFormErrors = Partial<Record<keyof ListingFormValues, string>>;

export type ListingFormResult =
  | { ok: true; data: ListingFormValues }
  | { ok: false; errors: ListingFormErrors; values: ListingFormValues };

const LIMITS = {
  title: 120,
  slug: 80,
  category: 60,
  quantity: 80,
  location: 120,
  summary: 300,
  description: 20_000,
  price: 18,
  demoUrl: 300,
  licenseTerms: 10_000,
  version: 40,
} as const;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PRICE_RE = /^\d{1,9}(\.\d{1,2})?$/;
const DEMO_URL_RE = /^https?:\/\/[^\s<>"']+$/i;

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
  return base || "listing";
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

export function validateListingForm(
  form: FormData,
  opts?: { defaultCondition?: ListingCondition },
): ListingFormResult {
  const title = clean(form.get("title"), LIMITS.title);
  const rawSlug = clean(form.get("slug"), LIMITS.slug).toLowerCase();
  const slug = rawSlug || slugify(title);
  const categoryRaw = clean(form.get("category"), LIMITS.category);
  const category = categoryRaw;
  const statusRaw = clean(form.get("status"), 30);
  const conditionRaw = clean(form.get("condition"), 30);
  const kindRaw = clean(form.get("kind"), 20);
  const demoUrl = clean(form.get("demoUrl"), LIMITS.demoUrl);
  const licenseTerms = clean(form.get("licenseTerms"), LIMITS.licenseTerms, true);
  const version = clean(form.get("version"), LIMITS.version);
  const price = clean(form.get("price"), LIMITS.price).replace(/,/g, "");
  const currencyRaw = clean(form.get("currency"), 10);
  const quantity = clean(form.get("quantity"), LIMITS.quantity);
  const location = clean(form.get("location"), LIMITS.location);
  const summary = clean(form.get("summary"), LIMITS.summary, true);
  const description = clean(form.get("description"), LIMITS.description, true);
  const sortOrderRaw = clean(form.get("sortOrder"), 6);
  const sortOrder = Number(sortOrderRaw === "" ? 0 : sortOrderRaw);

  const values: ListingFormValues = {
    title,
    slug,
    category,
    status: (isListingStatus(statusRaw) ? statusRaw : "ACTIVE") as ListingStatus,
    condition: isListingCondition(conditionRaw)
      ? conditionRaw
      : (opts?.defaultCondition ?? "USED"),
    kind: (isListingKind(kindRaw) ? kindRaw : "CLASSIFIED") as ListingKind,
    demoUrl,
    licenseTerms,
    version,
    price,
    currency: (isCurrency(currencyRaw) ? currencyRaw : "USD") as Currency,
    quantity,
    location,
    summary,
    description,
    sortOrder: Number.isFinite(sortOrder) ? Math.min(Math.max(Math.trunc(sortOrder), 0), 9999) : 0,
    featured: checked(form, "featured"),
    published: checked(form, "published"),
    archived: checked(form, "archived"),
  };

  const errors: ListingFormErrors = {};
  if (title.length < 3) errors.title = "Enter a title of at least 3 characters.";
  if (!SLUG_RE.test(slug)) errors.slug = "Use lowercase letters, numbers and single hyphens only (for example, arabica-green-coffee).";
  if (!isListingCategory(categoryRaw)) errors.category = "Choose businesses and projects or software and programs.";
  if (!isListingStatus(statusRaw)) errors.status = "Select a listing status.";
  if (demoUrl !== "" && !DEMO_URL_RE.test(demoUrl)) errors.demoUrl = "Enter a full demo URL starting with https:// (or leave it empty).";
  if (!isCurrency(currencyRaw)) errors.currency = "Select a currency.";
  if (price !== "" && !PRICE_RE.test(price)) errors.price = "Enter a price like 1500 or 1500.50, or leave it empty for 'price on request'.";
  if (summary.length < 10) errors.summary = "Enter a short summary of at least 10 characters.";
  if (description.length < 20) errors.description = "Enter a description of at least 20 characters.";

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}

export type ListingFilters = {
  q: string;
  category: string | null;
  kind: ListingKind | null;
};

const EMPTY_FILTERS: ListingFilters = { q: "", category: null, kind: null };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

/** Normalises raw searchParams from the buy & sell page into safe filter values. */
export function parseListingFilters(sp: Record<string, string | string[] | undefined> | undefined): ListingFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const q = first(sp.q).trim().slice(0, 100);
  const categoryRaw = first(sp.category).trim().slice(0, LIMITS.category);
  const kindRaw = first(sp.kind).trim().slice(0, 20);
  return {
    q,
    category: isListingCategory(categoryRaw) ? categoryRaw : null,
    kind: isListingKind(kindRaw) ? kindRaw : null,
  };
}

export function hasActiveFilters(filters: ListingFilters): boolean {
  return Boolean(filters.q || filters.category || filters.kind);
}

/** Formats an amount for display, e.g. "$1,500.00". Returns null when there is no price. */
export function formatPrice(
  amount: string | number | { toString(): string } | null | undefined,
  currency: string,
): string | null {
  if (amount === null || amount === undefined || amount === "") return null;
  const n = typeof amount === "number" ? amount : Number(String(amount));
  if (!Number.isFinite(n)) return null;
  const code = isCurrency(currency) ? currency : "USD";
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: code, minimumFractionDigits: 2 }).format(n);
  } catch {
    return `${code} ${n.toFixed(2)}`;
  }
}

// ---------------------------------------------------------------------------
// Inquiry form (public, on each listing detail page)
// ---------------------------------------------------------------------------

export type ListingInquiryField = "name" | "email" | "phone" | "message";

export type ListingInquiryState = {
  status: "idle" | "error" | "success" | "unavailable";
  message?: string;
  /** Tracking code shown to the buyer on success (absent for honeypot hits). */
  reference?: string;
  errors?: Partial<Record<ListingInquiryField, string>>;
  values?: Partial<Record<ListingInquiryField, string>>;
};

export type CleanListingInquiry = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

const INQUIRY_LIMITS = { name: 100, email: 254, phone: 40, message: 5000 } as const;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function validateListingInquiry(
  form: FormData,
): { ok: true; data: CleanListingInquiry } | { ok: false; errors: Partial<Record<ListingInquiryField, string>>; values: Partial<Record<ListingInquiryField, string>> } {
  const data: CleanListingInquiry = {
    name: clean(form.get("name"), INQUIRY_LIMITS.name),
    email: clean(form.get("email"), INQUIRY_LIMITS.email).toLowerCase(),
    phone: clean(form.get("phone"), INQUIRY_LIMITS.phone),
    message: clean(form.get("message"), INQUIRY_LIMITS.message, true),
  };
  const errors: Partial<Record<ListingInquiryField, string>> = {};

  if (data.name.length < 2) errors.name = "Enter your full name.";
  if (!data.email) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(data.email)) errors.email = "Enter a valid email address, for example name@company.com.";
  if (data.message.length < 10) errors.message = "Enter a message of at least 10 characters.";

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values: { ...data } };
  }
  return { ok: true, data };
}

// ---------------------------------------------------------------------------
// Product pricing tiers (admin, on the listing edit page)
// ---------------------------------------------------------------------------

export const MAX_PRODUCT_TIERS = 6;

export type ProductTierRow = {
  /** Existing tier id, or "" for a new row. */
  id: string;
  name: string;
  price: string;
  currency: string;
  description: string;
};

export type ProductTierRowError = Partial<Record<keyof ProductTierRow, string>>;

export type ProductTiersResult =
  | { ok: true; rows: ProductTierRow[] }
  | { ok: false; error: string; rows?: ProductTierRow[]; rowErrors?: ProductTierRowError[] };

const TIER_NAME_LIMIT = 60;
const TIER_DESCRIPTION_LIMIT = 300;

function rowClean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  return clean(value, max, multiline);
}

/**
 * Parses the hidden JSON payload built by ProductTiersForm.
 * Rows with a blank name AND blank price are dropped (empty add-row slots).
 */
export function validateProductTiersJson(raw: FormDataEntryValue | null): ProductTiersResult {
  if (typeof raw !== "string" || raw.trim() === "") return { ok: true, rows: [] };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "The pricing tiers could not be read. Please reload the page and try again." };
  }
  if (!Array.isArray(parsed)) {
    return { ok: false, error: "The pricing tiers could not be read. Please reload the page and try again." };
  }
  if (parsed.length > MAX_PRODUCT_TIERS) {
    return { ok: false, error: `A product can have at most ${MAX_PRODUCT_TIERS} pricing tiers.` };
  }

  const rows: ProductTierRow[] = [];
  const rowErrors: ProductTierRowError[] = [];
  let hasError = false;

  for (const entry of parsed as Record<string, unknown>[]) {
    const id = typeof entry.id === "string" ? entry.id.trim().slice(0, 40) : "";
    const name = rowClean(typeof entry.name === "string" ? entry.name : null, TIER_NAME_LIMIT);
    const price = rowClean(typeof entry.price === "string" ? entry.price : null, LIMITS.price).replace(/,/g, "");
    const currencyRaw = rowClean(typeof entry.currency === "string" ? entry.currency : null, 10);
    const description = rowClean(typeof entry.description === "string" ? entry.description : null, TIER_DESCRIPTION_LIMIT, true);

    if (name === "" && price === "") continue; // empty row

    const row: ProductTierRow = {
      id,
      name,
      price,
      currency: isCurrency(currencyRaw) ? currencyRaw : "USD",
      description,
    };
    const errs: ProductTierRowError = {};
    if (name.length < 2) errs.name = "Enter a tier name of at least 2 characters.";
    if (price === "" || !PRICE_RE.test(price)) errs.price = "Enter a price like 49 or 49.99.";
    if (!isCurrency(currencyRaw)) errs.currency = "Select a currency.";

    if (Object.keys(errs).length > 0) {
      hasError = true;
      rowErrors.push(errs);
    } else {
      rowErrors.push({});
    }
    rows.push(row);
  }

  if (hasError) return { ok: false, error: "Please correct the highlighted tier rows.", rows, rowErrors };
  return { ok: true, rows };
}

// ---------------------------------------------------------------------------
// Product changelog entry (admin, on the listing edit page)
// ---------------------------------------------------------------------------

export type ProductUpdateField = "version" | "notes";

export type ProductUpdateState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<ProductUpdateField, string>>;
  values?: Partial<Record<ProductUpdateField, string>>;
};

const UPDATE_LIMITS = { version: 40, notes: 2000 } as const;

export function validateProductUpdateForm(form: FormData):
  | { ok: true; data: { version: string; notes: string } }
  | { ok: false; errors: Partial<Record<ProductUpdateField, string>>; values: Partial<Record<ProductUpdateField, string>> } {
  const version = clean(form.get("version"), UPDATE_LIMITS.version);
  const notes = clean(form.get("notes"), UPDATE_LIMITS.notes, true);
  const errors: Partial<Record<ProductUpdateField, string>> = {};
  if (version.length < 1) errors.version = "Enter a version, for example 1.2.0.";
  if (notes.length < 10) errors.notes = "Describe the update in at least 10 characters.";
  const values = { version, notes };
  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}
