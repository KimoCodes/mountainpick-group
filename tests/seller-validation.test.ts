import { describe, expect, it } from "vitest";
import {
  isSubmissionStatus,
  newReference,
  normalizeReference,
  parseSubmissionFilters,
  REFERENCE_RE,
  SUBMISSION_STATUSES,
  SUBMISSION_STATUS_LABELS,
  validateSellerForm,
} from "@/lib/seller-validation";

function form(data: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(data)) fd.set(key, value);
  return fd;
}

const VALID = {
  name: "Grace Seller",
  email: "grace@example.com",
  phone: "+250 788 111 222",
  organisation: "Hillside Farms",
  title: "Coffee washing station",
  category: "Businesses and projects",
  description: "An established washing station with drying beds, storage and offtake relationships available for acquisition.",
  quantity: "1 unit",
  location: "Western Province",
  price: "85000",
  currency: "USD",
  consent: "on",
  ownershipConsent: "on",
};

describe("validateSellerForm", () => {
  it("accepts a complete submission", () => {
    const result = validateSellerForm(form(VALID));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.email).toBe("grace@example.com");
      expect(result.data.price).toBe("85000");
      expect(result.data.category).toBe("Businesses and projects");
    }
  });

  it("allows an empty price (on request)", () => {
    const result = validateSellerForm(form({ ...VALID, price: "" }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.price).toBe("");
  });

  it("only accepts the platform's listing categories", () => {
    const rejected = validateSellerForm(form({ ...VALID, category: "Agriculture" }));
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) expect(rejected.errors.category).toBeTruthy();

    const accepted = validateSellerForm(form({ ...VALID, category: "Software and programs" }));
    expect(accepted.ok).toBe(true);
  });

  it("requires ownership consent", () => {
    const result = validateSellerForm(form({ ...VALID, ownershipConsent: "off" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.ownershipConsent).toBeTruthy();
  });

  it("requires privacy consent", () => {
    const result = validateSellerForm(form({ ...VALID, consent: "off" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.consent).toBeTruthy();
  });

  it("rejects short or missing fields", () => {
    const result = validateSellerForm(form({ ...VALID, name: "", title: "ab", description: "too short" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.title).toBeTruthy();
      expect(result.errors.description).toBeTruthy();
      expect(result.values.title).toBe("ab"); // values echoed back for re-fill
    }
  });

  it("rejects invalid email, price and category", () => {
    const result = validateSellerForm(form({ ...VALID, email: "not-an-email", price: "abc", category: "a,b" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.email).toBeTruthy();
      expect(result.errors.price).toBeTruthy();
      expect(result.errors.category).toBeTruthy();
    }
  });

  it("strips control characters and caps lengths", () => {
    const result = validateSellerForm(form({ ...VALID, phone: "0788\u0000\u0001 111", title: "x".repeat(300) }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.phone).not.toContain("\u0000");
      expect(result.data.title.length).toBeLessThanOrEqual(120);
    }
  });
});

describe("submission statuses", () => {
  it("labels every status", () => {
    for (const status of SUBMISSION_STATUSES) {
      expect(SUBMISSION_STATUS_LABELS[status]).toBeTruthy();
    }
    expect(isSubmissionStatus("UNDER_REVIEW")).toBe(true);
    expect(isSubmissionStatus("nope")).toBe(false);
  });
});

describe("reference codes", () => {
  it("matches the issued format", () => {
    expect(REFERENCE_RE.test("MP-7F3K9QZ2")).toBe(true);
    expect(REFERENCE_RE.test("mp-7f3k9qz2")).toBe(false); // canonical form is uppercase
    expect(REFERENCE_RE.test("MP-SHORT")).toBe(false);
  });

  it("normalises lookup input", () => {
    expect(normalizeReference("  mp-7f3k9qz2 ")).toBe("MP-7F3K9QZ2");
    expect(normalizeReference("MP-7F3K9QZ2")).toBe("MP-7F3K9QZ2");
    expect(normalizeReference("garbage")).toBe("");
    expect(normalizeReference("")).toBe("");
  });

  it("issues codes that match the format and round-trip", () => {
    const a = newReference();
    const b = newReference();
    expect(REFERENCE_RE.test(a)).toBe(true);
    expect(normalizeReference(a)).toBe(a);
    expect(a).not.toBe(b);
  });
});

describe("parseSubmissionFilters", () => {
  it("returns empty filters for missing params", () => {
    expect(parseSubmissionFilters(undefined)).toEqual({ status: null });
  });

  it("keeps only valid statuses", () => {
    expect(parseSubmissionFilters({ status: "APPROVED" }).status).toBe("APPROVED");
    expect(parseSubmissionFilters({ status: "nope" }).status).toBeNull();
  });
});
