/**
 * Developer collaboration form validation (Phase 4): collaboration projects,
 * join requests, chat messages and moderation reports.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */

export const COLLAB_LIMITS = {
  title: 100,
  summary: 200,
  description: 5000,
  termsNote: 300,
  request: 2000,
  message: 2000,
  reason: 2000,
  item: 40,
  maxRoles: 8,
  maxSkills: 12,
  titleMin: 3,
  summaryMin: 10,
  descriptionMin: 20,
  requestMin: 10,
  reasonMin: 10,
} as const;

export const COLLAB_TERMS = ["VOLUNTEER", "PAID", "REVENUE_SHARE"] as const;
export type CollabTermsValue = (typeof COLLAB_TERMS)[number];

export const COLLAB_TERMS_LABELS: Record<CollabTermsValue, string> = {
  VOLUNTEER: "Volunteer",
  PAID: "Paid",
  REVENUE_SHARE: "Revenue share",
};

export const COLLAB_REQUEST_STATUSES = ["PENDING", "ACCEPTED", "DECLINED"] as const;
export type CollabRequestStatus = (typeof COLLAB_REQUEST_STATUSES)[number];

export const COLLAB_REQUEST_STATUS_LABELS: Record<CollabRequestStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
};

export const REPORT_REASONS = ["spam", "harassment", "scam", "inappropriate", "other"] as const;

export const REPORT_TARGET_TYPES = ["user", "project", "direct", "project-message"] as const;
export type ReportTargetType = (typeof REPORT_TARGET_TYPES)[number];

export const REPORT_TARGET_LABELS: Record<ReportTargetType, string> = {
  user: "Developer profile",
  project: "Collaboration project",
  direct: "Direct message",
  "project-message": "Project message",
};

export const REPORT_STATUSES = ["OPEN", "RESOLVED", "DISMISSED"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  OPEN: "Open",
  RESOLVED: "Resolved",
  DISMISSED: "Dismissed",
};
export type ReportReasonValue = (typeof REPORT_REASONS)[number];

export const REPORT_REASON_LABELS: Record<ReportReasonValue, string> = {
  spam: "Spam or misleading",
  harassment: "Harassment or abuse",
  scam: "Scam or fraud",
  inappropriate: "Inappropriate content",
  other: "Something else",
};

/**
 * Platform agreement snapshot — ownership, confidentiality and revenue share.
 * Stored verbatim on every acceptance so later wording changes never rewrite
 * an agreement someone already signed.
 */
export const AGREEMENT_TEXT = `Collaboration agreement

1. Ownership — each party keeps ownership of what they bring to the project. New work created together is jointly owned by the project owner and the active collaborators, unless a written note on this project says otherwise.
2. Confidentiality — project details, files and discussions are private to the project's owner and collaborators. Do not share them outside the project without the owner's permission.
3. Revenue share — any revenue split must be stated in the project's terms (terms note) before collaborators join. Splits apply to net revenue received from the project and are settled directly between the parties unless the project says Tensorafrica settles them.
4. Removal — the owner may remove a collaborator at any time; removal ends access to private files and discussions going forward.
5. Good faith — collaborate honestly, credit contributions, and raise disputes with the owner first.`;

export type CollabProjectField = "title" | "summary" | "description" | "roles" | "skills" | "terms" | "termsNote";

export type CollabProjectValues = {
  title: string;
  summary: string;
  description: string;
  roles: string[];
  skills: string[];
  terms: CollabTermsValue;
  termsNote: string;
};

export type CollabProjectErrors = Partial<Record<CollabProjectField, string>>;

export type CollabProjectResult =
  | { ok: true; data: CollabProjectValues }
  | { ok: false; errors: CollabProjectErrors; values: CollabProjectValues };

function clean(value: FormDataEntryValue | null, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function isTerms(value: string): value is CollabTermsValue {
  return (COLLAB_TERMS as readonly string[]).includes(value);
}

/** Splits comma/newline separated items into a trimmed, deduped list (capped). */
export function parseCollabList(raw: string, maxItems: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,\n]/)) {
    const item = part.trim().replace(/\s+/g, " ").slice(0, COLLAB_LIMITS.item);
    if (!item) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= maxItems) break;
  }
  return out;
}

/** Validates the collaboration project editor (create + edit share this). */
export function validateCollabProjectForm(form: FormData): CollabProjectResult {
  const termsRaw = clean(form.get("terms"), 30);
  const values: CollabProjectValues = {
    title: clean(form.get("title"), COLLAB_LIMITS.title),
    summary: clean(form.get("summary"), COLLAB_LIMITS.summary),
    description: clean(form.get("description"), COLLAB_LIMITS.description),
    roles: parseCollabList(
      typeof form.get("roles") === "string" ? String(form.get("roles")).slice(0, 1000) : "",
      COLLAB_LIMITS.maxRoles,
    ),
    skills: parseCollabList(
      typeof form.get("skills") === "string" ? String(form.get("skills")).slice(0, 1000) : "",
      COLLAB_LIMITS.maxSkills,
    ),
    terms: isTerms(termsRaw) ? termsRaw : "VOLUNTEER",
    termsNote: clean(form.get("termsNote"), COLLAB_LIMITS.termsNote),
  };

  const errors: CollabProjectErrors = {};
  if (values.title.length < COLLAB_LIMITS.titleMin) {
    errors.title = `Enter a title of at least ${COLLAB_LIMITS.titleMin} characters.`;
  }
  if (values.summary.length < COLLAB_LIMITS.summaryMin) {
    errors.summary = `Write a summary of at least ${COLLAB_LIMITS.summaryMin} characters.`;
  }
  if (values.description.length < COLLAB_LIMITS.descriptionMin) {
    errors.description = `Write a description of at least ${COLLAB_LIMITS.descriptionMin} characters.`;
  }
  if (!isTerms(termsRaw)) {
    errors.terms = "Choose volunteer, paid or revenue share.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}

export type CollabRequestValues = { message: string };
export type CollabRequestResult =
  | { ok: true; data: CollabRequestValues }
  | { ok: false; errors: { message: string }; values: CollabRequestValues };

/** Validates a collaboration join request message. */
export function validateCollabRequestForm(form: FormData): CollabRequestResult {
  const values: CollabRequestValues = {
    message: clean(form.get("message"), COLLAB_LIMITS.request),
  };
  if (values.message.length < COLLAB_LIMITS.requestMin) {
    return {
      ok: false,
      errors: { message: `Introduce yourself in at least ${COLLAB_LIMITS.requestMin} characters.` },
      values,
    };
  }
  return { ok: true, data: values };
}

export type ChatMessageValues = { body: string };
export type ChatMessageResult =
  | { ok: true; data: ChatMessageValues }
  | { ok: false; errors: { body: string }; values: ChatMessageValues };

/** Validates a chat message (direct or project thread). */
export function validateChatMessageForm(form: FormData): ChatMessageResult {
  const values: ChatMessageValues = { body: clean(form.get("body"), COLLAB_LIMITS.message) };
  if (!values.body) {
    return { ok: false, errors: { body: "Write a message first." }, values };
  }
  return { ok: true, data: values };
}

export type ReportValues = { reason: ReportReasonValue; details: string };
export type ReportResult =
  | { ok: true; data: ReportValues }
  | { ok: false; errors: { reason?: string; details?: string }; values: ReportValues };

/** Validates a moderation report (target type/id are validated by the action). */
export function validateReportForm(form: FormData): ReportResult {
  const reasonRaw = clean(form.get("reason"), 40);
  const values: ReportValues = {
    reason: (REPORT_REASONS as readonly string[]).includes(reasonRaw)
      ? (reasonRaw as ReportReasonValue)
      : ("" as ReportReasonValue),
    details: clean(form.get("details"), COLLAB_LIMITS.reason),
  };
  const errors: { reason?: string; details?: string } = {};
  if (!values.reason) errors.reason = "Choose a reason.";
  if (values.details.length < COLLAB_LIMITS.reasonMin) {
    errors.details = `Describe the issue in at least ${COLLAB_LIMITS.reasonMin} characters.`;
  }
  if (errors.reason || errors.details) return { ok: false, errors, values };
  return { ok: true, data: values };
}
