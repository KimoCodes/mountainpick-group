/**
 * Support ticket terms, status flow, message validation and filters.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */

export const SUPPORT_STATUSES = ["OPEN", "ANSWERED", "CLOSED"] as const;
export type SupportStatus = (typeof SUPPORT_STATUSES)[number];

export const SUPPORT_STATUS_LABELS: Record<SupportStatus, string> = {
  OPEN: "Awaiting support",
  ANSWERED: "Awaiting your reply",
  CLOSED: "Closed",
};

export function isSupportStatus(value: string): value is SupportStatus {
  return (SUPPORT_STATUSES as readonly string[]).includes(value);
}

export const SUPPORT_LIMITS = { subject: 120, body: 5000, reply: 5000 } as const;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let v = value.normalize("NFC").replace(/\r\n?/g, "\n");
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return v.trim().slice(0, max);
}

export type TicketFormField = "subject" | "body";

export type TicketFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<TicketFormField, string>>;
  values?: Partial<Record<TicketFormField, string>>;
};

export type CleanTicketForm = { subject: string; body: string };

/** New ticket: subject + first message. orderId/listingId come from context. */
export function validateTicketForm(form: FormData):
  | { ok: true; data: CleanTicketForm }
  | { ok: false; errors: Partial<Record<TicketFormField, string>>; values: Partial<Record<TicketFormField, string>> } {
  const subject = clean(form.get("subject"), SUPPORT_LIMITS.subject);
  const body = clean(form.get("body"), SUPPORT_LIMITS.body, true);
  const errors: Partial<Record<TicketFormField, string>> = {};
  if (subject.length < 5) errors.subject = "Enter a subject of at least 5 characters.";
  if (body.length < 10) errors.body = "Describe the issue in at least 10 characters.";
  const values = { subject, body };
  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}

/** Reply on an existing thread (buyer or staff). */
export function validateTicketReply(form: FormData): { ok: true; body: string } | { ok: false; error: string } {
  const body = clean(form.get("body"), SUPPORT_LIMITS.reply, true);
  if (body.length < 1) return { ok: false, error: "Enter a message before sending." };
  return { ok: true, body };
}

export type SupportFilters = {
  status: SupportStatus | null;
  q: string;
};

const EMPTY_FILTERS: SupportFilters = { status: null, q: "" };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

/** Normalises raw searchParams from the support pages into safe filter values. */
export function parseSupportFilters(sp: Record<string, string | string[] | undefined> | undefined): SupportFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const statusRaw = first(sp.status).trim().slice(0, 20);
  const q = first(sp.q).trim().slice(0, 100);
  return {
    status: isSupportStatus(statusRaw) ? statusRaw : null,
    q,
  };
}

export function hasActiveSupportFilters(filters: SupportFilters): boolean {
  return Boolean(filters.status || filters.q);
}

export type TicketReplyState = {
  status: "idle" | "error";
  message?: string;
};

/** Ensures a buyer email looks sane when snapshots are taken at ticket creation. */
export function isBuyerEmail(value: string): boolean {
  return EMAIL_RE.test(value);
}
