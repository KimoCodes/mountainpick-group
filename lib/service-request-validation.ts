// Service request intake: statuses, categories, form validation and admin filters.
// Pure module — no db, no next imports — so it stays unit-testable.

export const SERVICE_REQUEST_STATUSES = [
  "SUBMITTED",
  "IN_REVIEW",
  "PROPOSED",
  "ACCEPTED",
  "DECLINED",
  "CLOSED",
] as const;
export type ServiceRequestStatus = (typeof SERVICE_REQUEST_STATUSES)[number];

export const SERVICE_REQUEST_STATUS_LABELS: Record<ServiceRequestStatus, string> = {
  SUBMITTED: "Submitted",
  IN_REVIEW: "In review",
  PROPOSED: "Proposal sent",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  CLOSED: "Closed",
};

export function isServiceRequestStatus(value: string): value is ServiceRequestStatus {
  return (SERVICE_REQUEST_STATUSES as readonly string[]).includes(value);
}

/**
 * Statuses staff may set directly from the admin panel. PROPOSED / ACCEPTED /
 * DECLINED are driven by the proposal flow (send, accept, decline) instead.
 */
export const STAFF_SETTABLE_REQUEST_STATUSES = ["IN_REVIEW", "CLOSED"] as const;

/** Request statuses a staff member may send a new proposal for. */
export const PROPOSABLE_REQUEST_STATUSES: readonly ServiceRequestStatus[] = [
  "SUBMITTED",
  "IN_REVIEW",
  "DECLINED",
];

export const SERVICE_REQUEST_CATEGORIES = [
  "Web application",
  "Mobile application",
  "Enterprise system",
  "Data & AI",
  "Infrastructure & DevOps",
  "Consulting & advisory",
  "Other",
] as const;
export type ServiceRequestCategory = (typeof SERVICE_REQUEST_CATEGORIES)[number];

export function isServiceRequestCategory(value: string): value is ServiceRequestCategory {
  return (SERVICE_REQUEST_CATEGORIES as readonly string[]).includes(value);
}

// ---------------------------------------------------------------------------
// Intake form (public /start-a-project and dashboard "new request")
// ---------------------------------------------------------------------------

export type ServiceRequestMode = "public" | "dashboard";

export type ServiceRequestField =
  | "name"
  | "email"
  | "organisation"
  | "phone"
  | "title"
  | "category"
  | "budget"
  | "timeline"
  | "description"
  | "consent";

export type ServiceRequestFormState = {
  status: "idle" | "error" | "unavailable";
  message?: string;
  errors?: Partial<Record<ServiceRequestField, string>>;
  values?: Partial<Record<ServiceRequestField, string>>;
};

export type CleanServiceRequest = {
  name: string;
  email: string;
  organisation: string;
  phone: string;
  title: string;
  category: string;
  description: string;
  budget: string;
  timeline: string;
};

const LIMITS = {
  name: 100,
  email: 254,
  organisation: 120,
  phone: 40,
  title: 150,
  budget: 120,
  timeline: 120,
  description: 8000,
} as const;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

// Strips control characters (including CR/LF unless multiline), normalises, trims and caps length.
function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let v = value.normalize("NFC").replace(/\r\n?/g, "\n");
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return v.trim().slice(0, max);
}

export function validateServiceRequestForm(
  form: FormData,
  mode: ServiceRequestMode,
):
  | { ok: true; data: CleanServiceRequest }
  | { ok: false; errors: Partial<Record<ServiceRequestField, string>>; values: Partial<Record<ServiceRequestField, string>> } {
  const data: CleanServiceRequest = {
    name: clean(form.get("name"), LIMITS.name),
    email: clean(form.get("email"), LIMITS.email).toLowerCase(),
    organisation: clean(form.get("organisation"), LIMITS.organisation),
    phone: clean(form.get("phone"), LIMITS.phone),
    title: clean(form.get("title"), LIMITS.title),
    category: clean(form.get("category"), 60),
    description: clean(form.get("description"), LIMITS.description, true),
    budget: clean(form.get("budget"), LIMITS.budget),
    timeline: clean(form.get("timeline"), LIMITS.timeline),
  };
  const errors: Partial<Record<ServiceRequestField, string>> = {};

  if (data.name.length < 2) errors.name = "Enter your full name.";
  if (!data.email) errors.email = "Enter your business email address.";
  else if (!EMAIL_RE.test(data.email)) errors.email = "Enter a valid email address, for example name@company.com.";
  if (data.title.length < 5) errors.title = "Give your request a short title (at least 5 characters).";
  if (!isServiceRequestCategory(data.category)) errors.category = "Select what kind of help you need.";
  if (data.description.length < 20) errors.description = "Describe what you need built (at least 20 characters).";
  // Consent is only collected on the public form; signed-in users already agreed at sign-up.
  if (mode === "public" && form.get("consent") !== "on") {
    errors.consent = "Confirm that you have read the Privacy Policy.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values: { ...data } };
  }
  return { ok: true, data };
}

// ---------------------------------------------------------------------------
// Admin list filters
// ---------------------------------------------------------------------------

export type RequestFilters = {
  status: ServiceRequestStatus | null;
  q: string;
};

const EMPTY_FILTERS: RequestFilters = { status: null, q: "" };

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] ?? "" : value ?? "").trim();
}

export function parseRequestFilters(
  sp: Record<string, string | string[] | undefined> | undefined,
): RequestFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const statusRaw = first(sp.status);
  const q = first(sp.q).slice(0, 100);
  return {
    status: isServiceRequestStatus(statusRaw) ? statusRaw : null,
    q,
  };
}

export function hasActiveRequestFilters(filters: RequestFilters): boolean {
  return Boolean(filters.status || filters.q);
}

export function requestFilterQuery(filters: RequestFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.q) params.set("q", filters.q);
  const s = params.toString();
  return s ? `?${s}` : "";
}
