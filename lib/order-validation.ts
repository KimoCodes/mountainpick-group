/**
 * Product order terms, status flow and filters.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 *
 * There is no payment processing: an order records what was bought and
 * payment is arranged offline. Staff fulfil orders with a license key
 * and a download file.
 */

export const ORDER_STATUSES = ["PENDING", "FULFILLED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Awaiting fulfilment",
  FULFILLED: "Delivered",
  CANCELLED: "Cancelled",
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

/**
 * Allowed status transitions.
 * PENDING → FULFILLED | CANCELLED; CANCELLED → PENDING (reopen);
 * FULFILLED is terminal (the buyer already has the goods).
 */
export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return false;
  if (from === "PENDING") return to === "FULFILLED" || to === "CANCELLED";
  if (from === "CANCELLED") return to === "PENDING";
  return false;
}

/** A product is orderable when it is published, live and has a price or tiers. */
export function isOrderable(input: {
  published: boolean;
  archived: boolean;
  status: string;
  kind: string;
  hasPrice: boolean;
  hasTiers: boolean;
}): boolean {
  return (
    input.published &&
    !input.archived &&
    input.status === "ACTIVE" &&
    input.kind === "PRODUCT" &&
    (input.hasPrice || input.hasTiers)
  );
}

export type CheckoutField = "tierId" | "consent";

export type CheckoutState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<CheckoutField, string>>;
};

/** Checkout only needs tier selection (optional) and license consent (required). */
export function validateCheckoutForm(form: FormData): Partial<Record<CheckoutField, string>> {
  const errors: Partial<Record<CheckoutField, string>> = {};
  if (form.get("consent") !== "on") {
    errors.consent = "Accept the license terms to continue.";
  }
  return errors;
}

export type OrderFilters = {
  status: OrderStatus | null;
  q: string;
};

const EMPTY_FILTERS: OrderFilters = { status: null, q: "" };

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

/** Normalises raw searchParams from the orders pages into safe filter values. */
export function parseOrderFilters(sp: Record<string, string | string[] | undefined> | undefined): OrderFilters {
  if (!sp) return { ...EMPTY_FILTERS };
  const statusRaw = first(sp.status).trim().slice(0, 20);
  const q = first(sp.q).trim().slice(0, 100);
  return {
    status: isOrderStatus(statusRaw) ? statusRaw : null,
    q,
  };
}

export function hasActiveOrderFilters(filters: OrderFilters): boolean {
  return Boolean(filters.status || filters.q);
}
