import { describe, expect, it } from "vitest";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  isOrderStatus,
  canTransitionOrder,
  isOrderable,
  validateCheckoutForm,
  parseOrderFilters,
  hasActiveOrderFilters,
} from "@/lib/order-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

describe("order statuses", () => {
  it("labels and guards every status", () => {
    for (const s of ORDER_STATUSES) expect(ORDER_STATUS_LABELS[s]).toBeTruthy();
    expect(isOrderStatus("PENDING")).toBe(true);
    expect(isOrderStatus("SHIPPED")).toBe(false);
  });

  it("allows only the offline-fulfilment transitions", () => {
    expect(canTransitionOrder("PENDING", "FULFILLED")).toBe(true);
    expect(canTransitionOrder("PENDING", "CANCELLED")).toBe(true);
    expect(canTransitionOrder("CANCELLED", "PENDING")).toBe(true);
    expect(canTransitionOrder("FULFILLED", "PENDING")).toBe(false);
    expect(canTransitionOrder("FULFILLED", "CANCELLED")).toBe(false);
    expect(canTransitionOrder("PENDING", "PENDING")).toBe(false);
  });
});

describe("isOrderable", () => {
  const base = { published: true, archived: false, status: "ACTIVE", kind: "PRODUCT", hasPrice: true, hasTiers: false };

  it("accepts a priced published product", () => {
    expect(isOrderable(base)).toBe(true);
  });

  it("accepts a tier-only product", () => {
    expect(isOrderable({ ...base, hasPrice: false, hasTiers: true })).toBe(true);
  });

  it("rejects drafts, archived, sold, classifieds and price-less products", () => {
    expect(isOrderable({ ...base, published: false })).toBe(false);
    expect(isOrderable({ ...base, archived: true })).toBe(false);
    expect(isOrderable({ ...base, status: "SOLD" })).toBe(false);
    expect(isOrderable({ ...base, kind: "CLASSIFIED" })).toBe(false);
    expect(isOrderable({ ...base, hasPrice: false, hasTiers: false })).toBe(false);
  });
});

describe("validateCheckoutForm", () => {
  it("requires license consent", () => {
    expect(validateCheckoutForm(form({}))).toEqual({ consent: "Accept the license terms to continue." });
    expect(validateCheckoutForm(form({ consent: "on" }))).toEqual({});
  });
});

describe("parseOrderFilters", () => {
  it("returns empty filters for missing params", () => {
    expect(parseOrderFilters(undefined)).toEqual({ status: null, q: "" });
  });

  it("keeps valid statuses and drops junk", () => {
    expect(parseOrderFilters({ status: "FULFILLED", q: "  MP-ABC12345  " })).toEqual({
      status: "FULFILLED",
      q: "MP-ABC12345",
    });
    expect(parseOrderFilters({ status: "nope" }).status).toBeNull();
  });

  it("reports active filters", () => {
    expect(hasActiveOrderFilters(parseOrderFilters(undefined))).toBe(false);
    expect(hasActiveOrderFilters(parseOrderFilters({ status: "PENDING" }))).toBe(true);
  });
});
