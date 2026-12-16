import { describe, expect, it } from "vitest";
import {
  SUPPORT_STATUSES,
  SUPPORT_STATUS_LABELS,
  isSupportStatus,
  validateTicketForm,
  validateTicketReply,
  parseSupportFilters,
  hasActiveSupportFilters,
  isBuyerEmail,
} from "@/lib/support-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

describe("support statuses", () => {
  it("labels and guards every status", () => {
    for (const s of SUPPORT_STATUSES) expect(SUPPORT_STATUS_LABELS[s]).toBeTruthy();
    expect(isSupportStatus("OPEN")).toBe(true);
    expect(isSupportStatus("NEW")).toBe(false);
  });
});

describe("validateTicketForm", () => {
  it("accepts a valid subject and body", () => {
    const result = validateTicketForm(
      form({ subject: "License key does not activate", body: "The key from my order says invalid on activation." }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.subject).toContain("License key");
  });

  it("rejects short subject and body", () => {
    const result = validateTicketForm(form({ subject: "Hi", body: "broken" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.subject).toBeTruthy();
      expect(result.errors.body).toBeTruthy();
      expect(result.values?.subject).toBe("Hi");
    }
  });
});

describe("validateTicketReply", () => {
  it("accepts a non-empty reply and trims it", () => {
    const result = validateTicketReply(form({ body: "  We have re-sent the key.  " }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.body).toBe("We have re-sent the key.");
  });

  it("rejects an empty reply", () => {
    expect(validateTicketReply(form({ body: "   " })).ok).toBe(false);
  });
});

describe("parseSupportFilters", () => {
  it("returns empty filters for missing params", () => {
    expect(parseSupportFilters(undefined)).toEqual({ status: null, q: "" });
  });

  it("keeps valid statuses and drops junk", () => {
    expect(parseSupportFilters({ status: "ANSWERED", q: "MP-XYZ" })).toEqual({ status: "ANSWERED", q: "MP-XYZ" });
    expect(parseSupportFilters({ status: "nope" }).status).toBeNull();
  });

  it("reports active filters", () => {
    expect(hasActiveSupportFilters(parseSupportFilters(undefined))).toBe(false);
    expect(hasActiveSupportFilters(parseSupportFilters({ q: "key" }))).toBe(true);
  });
});

describe("isBuyerEmail", () => {
  it("accepts plain emails and rejects junk", () => {
    expect(isBuyerEmail("buyer@example.com")).toBe(true);
    expect(isBuyerEmail("not-an-email")).toBe(false);
    expect(isBuyerEmail("a@b")).toBe(false);
  });
});
