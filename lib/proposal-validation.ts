// Proposal (quote) validation and the rules for sending / withdrawing proposals.
// Pure module — no db, no next imports — so it stays unit-testable.

import { CURRENCIES, isCurrency, type Currency } from "@/lib/listing-validation";
import { PROPOSABLE_REQUEST_STATUSES, type ServiceRequestStatus } from "@/lib/service-request-validation";

export const PROPOSAL_STATUSES = ["SENT", "ACCEPTED", "DECLINED", "WITHDRAWN"] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export const PROPOSAL_STATUS_LABELS: Record<ProposalStatus, string> = {
  SENT: "Awaiting your response",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  WITHDRAWN: "Withdrawn",
};

export function isProposalStatus(value: string): value is ProposalStatus {
  return (PROPOSAL_STATUSES as readonly string[]).includes(value);
}

export { CURRENCIES };
export type { Currency };
export { isCurrency };

/** A staff member may send a proposal while the request is open and none is awaiting a response. */
export function canSendProposal(
  requestStatus: ServiceRequestStatus,
  hasSentProposal: boolean,
): boolean {
  return !hasSentProposal && (PROPOSABLE_REQUEST_STATUSES as readonly string[]).includes(requestStatus);
}

/** Only the proposal currently awaiting a response can be withdrawn. */
export function canWithdrawProposal(status: ProposalStatus): boolean {
  return status === "SENT";
}

/** The client may accept or decline only a proposal that is awaiting their response. */
export function canRespondToProposal(status: ProposalStatus): boolean {
  return status === "SENT";
}

// ---------------------------------------------------------------------------
// Staff "send proposal" form
// ---------------------------------------------------------------------------

export type ProposalField = "summary" | "amount" | "currency" | "validUntil" | "notes";

export type ProposalFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<ProposalField, string>>;
  values?: Partial<Record<ProposalField, string>>;
};

export type CleanProposal = {
  summary: string;
  amount: number;
  currency: Currency;
  /** null when left blank. */
  validUntil: Date | null;
  notes: string;
};

const LIMITS = { summary: 4000, notes: 4000 } as const;
const MAX_AMOUNT = 99_999_999.99;

function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let v = value.normalize("NFC").replace(/\r\n?/g, "\n");
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return v.trim().slice(0, max);
}

/** Parses a date-only input (YYYY-MM-DD) into a local-midnight Date; null when blank/invalid. */
export function parseDateInput(value: FormDataEntryValue | null): Date | null {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const d = new Date(`${raw}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function validateProposalForm(
  form: FormData,
):
  | { ok: true; data: CleanProposal }
  | { ok: false; errors: Partial<Record<ProposalField, string>>; values: Partial<Record<ProposalField, string>> } {
  const summary = clean(form.get("summary"), LIMITS.summary, true);
  const amountRaw = clean(form.get("amount"), 20).replace(/[\s,]/g, "");
  const currencyRaw = clean(form.get("currency"), 10).toUpperCase();
  const validUntil = parseDateInput(form.get("validUntil"));
  const validUntilRaw = typeof form.get("validUntil") === "string" ? (form.get("validUntil") as string).trim() : "";
  const notes = clean(form.get("notes"), LIMITS.notes, true);

  const errors: Partial<Record<ProposalField, string>> = {};
  const amount = Number(amountRaw);

  if (summary.length < 10) errors.summary = "Summarise the scope of work (at least 10 characters).";
  if (!amountRaw || !Number.isFinite(amount)) errors.amount = "Enter the quoted amount.";
  else if (amount <= 0) errors.amount = "The amount must be greater than zero.";
  else if (amount > MAX_AMOUNT) errors.amount = "The amount is too large.";
  if (!isCurrency(currencyRaw)) errors.currency = "Select a currency.";
  // A blank date is allowed; a malformed one is not.
  if (validUntilRaw && !validUntil) errors.validUntil = "Enter a valid date (YYYY-MM-DD).";

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      values: { summary, amount: amountRaw, currency: currencyRaw, validUntil: validUntilRaw, notes },
    };
  }
  return {
    ok: true,
    data: {
      summary,
      amount: Math.round(amount * 100) / 100,
      currency: currencyRaw as Currency,
      validUntil,
      notes,
    },
  };
}
