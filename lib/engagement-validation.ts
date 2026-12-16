// Engagement management: statuses, milestone/invoice forms and message bodies.
// Pure module — no db, no next imports — so it stays unit-testable.

import { CURRENCIES, isCurrency, type Currency } from "@/lib/listing-validation";
import { parseDateInput } from "@/lib/proposal-validation";

export { CURRENCIES, parseDateInput };
export type { Currency };

// ---------------------------------------------------------------------------
// Statuses
// ---------------------------------------------------------------------------

export const ENGAGEMENT_STATUSES = ["ACTIVE", "COMPLETED", "CANCELLED"] as const;
export type EngagementStatus = (typeof ENGAGEMENT_STATUSES)[number];

export const ENGAGEMENT_STATUS_LABELS: Record<EngagementStatus, string> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function isEngagementStatus(value: string): value is EngagementStatus {
  return (ENGAGEMENT_STATUSES as readonly string[]).includes(value);
}

export const MILESTONE_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"] as const;
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
};

export function isMilestoneStatus(value: string): value is MilestoneStatus {
  return (MILESTONE_STATUSES as readonly string[]).includes(value);
}

export const INVOICE_STATUSES = ["DRAFT", "SENT", "PAID", "VOID"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  PAID: "Paid",
  VOID: "Void",
};

export function isInvoiceStatus(value: string): value is InvoiceStatus {
  return (INVOICE_STATUSES as readonly string[]).includes(value);
}

/** Drafts may be deleted outright; anything else is voided instead of deleted. */
export function canDeleteInvoice(status: InvoiceStatus): boolean {
  return status === "DRAFT";
}

// ---------------------------------------------------------------------------
// Milestone form (staff)
// ---------------------------------------------------------------------------

export type MilestoneField = "title" | "description" | "dueDate";

export type MilestoneFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<MilestoneField, string>>;
  values?: Partial<Record<MilestoneField, string>>;
};

export type CleanMilestone = {
  title: string;
  description: string;
  dueDate: Date | null;
};

function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let v = value.normalize("NFC").replace(/\r\n?/g, "\n");
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return v.trim().slice(0, max);
}

export function validateMilestoneForm(
  form: FormData,
):
  | { ok: true; data: CleanMilestone }
  | { ok: false; errors: Partial<Record<MilestoneField, string>>; values: Partial<Record<MilestoneField, string>> } {
  const title = clean(form.get("title"), 150);
  const description = clean(form.get("description"), 2000, true);
  const dueDateRaw = typeof form.get("dueDate") === "string" ? (form.get("dueDate") as string).trim() : "";
  const dueDate = parseDateInput(form.get("dueDate"));

  const errors: Partial<Record<MilestoneField, string>> = {};
  if (title.length < 3) errors.title = "Enter a milestone title (at least 3 characters).";
  if (dueDateRaw && !dueDate) errors.dueDate = "Enter a valid date (YYYY-MM-DD).";

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values: { title, description, dueDate: dueDateRaw } };
  }
  return { ok: true, data: { title, description, dueDate } };
}

// ---------------------------------------------------------------------------
// Invoice form (staff) — record only, no payment processing.
// ---------------------------------------------------------------------------

export type InvoiceField = "amount" | "currency" | "description" | "dueAt";

export type InvoiceFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<InvoiceField, string>>;
  values?: Partial<Record<InvoiceField, string>>;
};

export type CleanInvoice = {
  amount: number;
  currency: Currency;
  description: string;
  dueAt: Date | null;
};

const MAX_AMOUNT = 99_999_999.99;

export function validateInvoiceForm(
  form: FormData,
):
  | { ok: true; data: CleanInvoice }
  | { ok: false; errors: Partial<Record<InvoiceField, string>>; values: Partial<Record<InvoiceField, string>> } {
  const amountRaw = clean(form.get("amount"), 20).replace(/[\s,]/g, "");
  const currencyRaw = clean(form.get("currency"), 10).toUpperCase();
  const description = clean(form.get("description"), 500, true);
  const dueAtRaw = typeof form.get("dueAt") === "string" ? (form.get("dueAt") as string).trim() : "";
  const dueAt = parseDateInput(form.get("dueAt"));

  const errors: Partial<Record<InvoiceField, string>> = {};
  const amount = Number(amountRaw);

  if (!amountRaw || !Number.isFinite(amount)) errors.amount = "Enter the invoice amount.";
  else if (amount <= 0) errors.amount = "The amount must be greater than zero.";
  else if (amount > MAX_AMOUNT) errors.amount = "The amount is too large.";
  if (!isCurrency(currencyRaw)) errors.currency = "Select a currency.";
  if (dueAtRaw && !dueAt) errors.dueAt = "Enter a valid date (YYYY-MM-DD).";

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      values: { amount: amountRaw, currency: currencyRaw, description, dueAt: dueAtRaw },
    };
  }
  return {
    ok: true,
    data: {
      amount: Math.round(amount * 100) / 100,
      currency: currencyRaw as Currency,
      description,
      dueAt,
    },
  };
}

// ---------------------------------------------------------------------------
// Message thread (client and staff)
// ---------------------------------------------------------------------------

export const MESSAGE_MAX_LENGTH = 5000;

export type MessageFormState = {
  status: "idle" | "error";
  message?: string;
  values?: { body?: string };
};

export function validateMessageBody(form: FormData): { ok: true; body: string } | { ok: false; message: string; body: string } {
  const raw = typeof form.get("body") === "string" ? (form.get("body") as string) : "";
  // Check the raw length first — clean() would silently truncate instead of warning.
  if (raw.length > MESSAGE_MAX_LENGTH) {
    return { ok: false, message: `Keep the message under ${MESSAGE_MAX_LENGTH} characters.`, body: raw.slice(0, MESSAGE_MAX_LENGTH) };
  }
  const body = clean(form.get("body"), MESSAGE_MAX_LENGTH, true);
  if (body.length < 1) return { ok: false, message: "Write a message before sending.", body };
  return { ok: true, body };
}
