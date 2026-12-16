import { describe, expect, it } from "vitest";
import {
  SERVICE_REQUEST_STATUSES,
  SERVICE_REQUEST_STATUS_LABELS,
  STAFF_SETTABLE_REQUEST_STATUSES,
  PROPOSABLE_REQUEST_STATUSES,
  isServiceRequestStatus,
  isServiceRequestCategory,
  validateServiceRequestForm,
  parseRequestFilters,
  hasActiveRequestFilters,
  requestFilterQuery,
} from "@/lib/service-request-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  organisation: "Analytical Engines Ltd",
  phone: "+250 700 000 000",
  title: "Inventory management system",
  category: "Enterprise system",
  description: "We need a stock tracking system for 12 warehouses with barcode scanning.",
  budget: "20k–40k USD",
  timeline: "3 months",
};

describe("service request statuses", () => {
  it("labels every status", () => {
    for (const s of SERVICE_REQUEST_STATUSES) expect(SERVICE_REQUEST_STATUS_LABELS[s]).toBeTruthy();
    expect(isServiceRequestStatus("SUBMITTED")).toBe(true);
    expect(isServiceRequestStatus("nope")).toBe(false);
  });

  it("lets staff set only review/closed directly — proposal states are flow-driven", () => {
    expect([...STAFF_SETTABLE_REQUEST_STATUSES].sort()).toEqual(["CLOSED", "IN_REVIEW"]);
    for (const s of STAFF_SETTABLE_REQUEST_STATUSES) expect(SERVICE_REQUEST_STATUSES).toContain(s);
    expect(STAFF_SETTABLE_REQUEST_STATUSES).not.toContain("ACCEPTED");
    expect(STAFF_SETTABLE_REQUEST_STATUSES).not.toContain("PROPOSED");
  });

  it("allows proposals on open requests only", () => {
    expect([...PROPOSABLE_REQUEST_STATUSES].sort()).toEqual(["DECLINED", "IN_REVIEW", "SUBMITTED"]);
    expect(PROPOSABLE_REQUEST_STATUSES).not.toContain("ACCEPTED");
    expect(PROPOSABLE_REQUEST_STATUSES).not.toContain("CLOSED");
  });
});

describe("service request categories", () => {
  it("guards category values", () => {
    expect(isServiceRequestCategory("Web application")).toBe(true);
    expect(isServiceRequestCategory("Blockchain")).toBe(false);
  });
});

describe("validateServiceRequestForm", () => {
  it("accepts a valid public submission", () => {
    const result = validateServiceRequestForm(form({ ...valid, consent: "on" }), "public");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.email).toBe("ada@example.com");
      expect(result.data.title).toBe("Inventory management system");
    }
  });

  it("does not require consent in dashboard mode", () => {
    const result = validateServiceRequestForm(form(valid), "dashboard");
    expect(result.ok).toBe(true);
  });

  it("requires consent on the public form", () => {
    const result = validateServiceRequestForm(form(valid), "public");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.consent).toBeTruthy();
  });

  it("requires name, email, title, category and description", () => {
    const result = validateServiceRequestForm(form({ consent: "on" }), "public");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.email).toBeTruthy();
      expect(result.errors.title).toBeTruthy();
      expect(result.errors.category).toBeTruthy();
      expect(result.errors.description).toBeTruthy();
    }
  });

  it("rejects malformed emails and unknown categories", () => {
    const result = validateServiceRequestForm(
      form({ ...valid, email: "nope", category: "Blockchain", consent: "on" }),
      "public",
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.email).toBeTruthy();
      expect(result.errors.category).toBeTruthy();
    }
  });

  it("caps absurdly long fields instead of echoing them", () => {
    const result = validateServiceRequestForm(
      form({ ...valid, title: "x".repeat(500), description: "y".repeat(500), consent: "on" }),
      "public",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.title.length).toBeLessThanOrEqual(150);
      expect(result.data.description.length).toBeLessThanOrEqual(8000);
    }
  });
});

describe("request filters", () => {
  it("parses valid statuses and ignores junk", () => {
    expect(parseRequestFilters({ status: "PROPOSED", q: " erp " })).toEqual({ status: "PROPOSED", q: "erp" });
    expect(parseRequestFilters({ status: "banana" }).status).toBeNull();
    expect(parseRequestFilters(undefined)).toEqual({ status: null, q: "" });
    expect(parseRequestFilters({ q: ["a", "b"] }).q).toBe("a");
  });

  it("detects active filters and rebuilds the query string", () => {
    expect(hasActiveRequestFilters({ status: null, q: "" })).toBe(false);
    expect(hasActiveRequestFilters({ status: "CLOSED", q: "" })).toBe(true);
    expect(hasActiveRequestFilters({ status: null, q: "x" })).toBe(true);
    expect(requestFilterQuery({ status: "IN_REVIEW", q: "erp" })).toBe("?status=IN_REVIEW&q=erp");
    expect(requestFilterQuery({ status: null, q: "" })).toBe("");
  });
});
