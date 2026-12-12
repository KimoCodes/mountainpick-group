/**
 * Seller submission terms, form validation and admin filters.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */
import { randomUUID } from "node:crypto";
import {
  CURRENCIES,
  isListingCategory,
  isCurrency,
  type Currency,
} from "@/lib/listing-validation";

export const SUBMISSION_STATUSES = ["RECEIVED", "UNDER_REVIEW", "APPROVED", "REJECTED"] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  RECEIVED: "Received",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export function isSubmissionStatus(value: string): value is SubmissionStatus {
  return (SUBMISSION_STATUSES as readonly string[]).includes(value);
}

/** Statuses an admin may set directly — APPROVED only happens via convert-to-listing. */
export const DIRECT_SUBMISSION_STATUSES = ["RECEIVED", "UNDER_REVIEW", "REJECTED"] as const;

/** Tracking codes look like MP-7F3K9QZ2 (issued on submit, shown to the submitter). */
export const REFERENCE_RE = /^MP-[A-Z0-9]{8}$/;

/** Normalises user input to the canonical reference form, or "" when it cannot match. */
export function normalizeReference(raw: string): string {
  const value = raw.trim().toUpperCase().replace(/\s+/g, "");
  return REFERENCE_RE.test(value) ? value : "";
}

/** Issues a new tracking code — matches REFERENCE_RE. Pure (crypto only), unit-tested. */
export function newReference(): string {
  return `MP-${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

export type SellerFormValues = {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  title: string;
  category: string;
  description: string;
  quantity: string;
  location: string;
  /** Raw amount as typed. Empty string = no price (on request). */
  price: string;
  currency: Currency;
};

export type SellerFormErrors = Partial<Record<keyof SellerFormValues | "consent" | "ownershipConsent", string>>;

export type SellerFormResult =
  | { ok: true; data: SellerFormValues }
  | { ok: false; errors: SellerFormErrors; values: SellerFormValues };

const LIMITS = {
  name: 100,
  email: 254,
  phone: 40,
  organisation: 120,
  title: 120,
  category: 60,
  description: 20_000,
  quantity: 80,
  location: 120,
  price: 18,
} as const;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const PRICE_RE = /^\d{1,9}(\.\d{1,2})?$/;

function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let v = value.normalize("NFC").replace(/\r\n?/g, "\n");
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return v.trim().slice(0, max);
}

export function validateSellerForm(form: FormData): SellerFormResult {
  const currencyRaw = clean(form.get("currency"), 10);
  const values: SellerFormValues = {
    name: clean(form.get("name"), LIMITS.name),
    email: clean(form.get("email"), LIMITS.email).toLowerCase(),
    phone: clean(form.get("phone"), LIMITS.phone),
    organisation: clean(form.get("organisation"), LIMITS.organisation),
    title: clean(form.get("title"), LIMITS.title),
    category: clean(form.get("category"), LIMITS.category),
    description: clean(form.get("description"), LIMITS.description, true),
    quantity: clean(form.get("quantity"), LIMITS.quantity),
    location: clean(form.get("location"), LIMITS.location),
    price: clean(form.get("price"), LIMITS.price).replace(/,/g, ""),
    currency: isCurrency(currencyRaw) ? currencyRaw : "USD",
  };

  const errors: SellerFormErrors = {};
  if (values.name.length < 2) errors.name = "Enter your full name.";
  if (!values.email) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(values.email)) errors.email = "Enter a valid email address, for example name@company.com.";
  if (values.title.length < 3) errors.title = "Enter a title of at least 3 characters.";
  if (!isListingCategory(values.category)) errors.category = "Choose businesses and projects or software and programs.";
  if (values.description.length < 50) errors.description = "Describe the business, project, software or program in at least 50 characters.";
  if (!isCurrency(currencyRaw)) errors.currency = "Select a currency.";
  if (values.price !== "" && !PRICE_RE.test(values.price)) {
    errors.price = "Enter a price like 1500 or 1500.50, or leave it empty for 'price on request'.";
  }
  if (form.get("consent") !== "on") errors.consent = "Confirm that you have read the Privacy Policy.";
  if (form.get("ownershipConsent") !== "on") errors.ownershipConsent = "Confirm that you own this or have authority to sell it.";

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}

export type SubmissionFilters = {
  status: SubmissionStatus | null;
};

const EMPTY_FILTERS: SubmissionFilters = { status: null };

export type SellerSubmitState = {
  status: "idle" | "error" | "success";
  message?: string;
  /** Tracking code shown to the seller on success (absent for honeypot hits). */
  reference?: string;
  errors?: SellerFormErrors;
  values?: Partial<SellerFormValues>;
};

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] ?? "" : value ?? "").trim();
}

/** Normalises raw searchParams from the admin submissions list into safe filter values. */
export function parseSubmissionFilters(
  sp: Record<string, string | string[] | undefined> | undefined,
): SubmissionFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const status = first(sp.status);
  return { status: isSubmissionStatus(status) ? status : null };
}

export { CURRENCIES };
