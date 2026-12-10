// Inquiry workflow: pipeline statuses, type labels and inbox filter parsing.

export const INQUIRY_STATUSES = ["NEW", "OPEN", "FOLLOW_UP", "CLOSED"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "New",
  OPEN: "Open",
  FOLLOW_UP: "Follow-up",
  CLOSED: "Closed",
};

export function isInquiryStatus(value: string): value is InquiryStatus {
  return (INQUIRY_STATUSES as readonly string[]).includes(value);
}

export const INQUIRY_TYPES = ["listing", "contact"] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const INQUIRY_TYPE_LABELS: Record<InquiryType, string> = {
  listing: "Listing",
  contact: "Contact",
};

export function isInquiryType(value: string): value is InquiryType {
  return (INQUIRY_TYPES as readonly string[]).includes(value);
}

export type InboxFilters = {
  type: InquiryType | null;
  status: InquiryStatus | null;
  /** "me" = assigned to the signed-in staff member; "unassigned" = no assignee. */
  assignee: "me" | "unassigned" | null;
  /** followUpAt window: overdue = before today, today = during the current day. */
  due: "overdue" | "today" | null;
};

const EMPTY_FILTERS: InboxFilters = { type: null, status: null, assignee: null, due: null };

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] ?? "" : value ?? "").trim();
}

export function parseInboxFilters(
  sp: Record<string, string | string[] | undefined> | undefined,
): InboxFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const type = first(sp.type);
  const status = first(sp.status);
  const assignee = first(sp.assignee);
  const due = first(sp.due);
  return {
    type: isInquiryType(type) ? type : null,
    status: isInquiryStatus(status) ? status : null,
    assignee: assignee === "me" || assignee === "unassigned" ? assignee : null,
    due: due === "overdue" || due === "today" ? due : null,
  };
}

export function hasActiveInboxFilters(filters: InboxFilters): boolean {
  return filters.type !== null || filters.status !== null || filters.assignee !== null || filters.due !== null;
}

/** Builds the /admin/inquiries query string for a filter set (empty string when nothing is set). */
export function inboxFilterQuery(filters: Partial<InboxFilters>): string {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.status) params.set("status", filters.status);
  if (filters.assignee) params.set("assignee", filters.assignee);
  if (filters.due) params.set("due", filters.due);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
