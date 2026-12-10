import { describe, expect, it } from "vitest";
import {
  INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
  INQUIRY_TYPES,
  INQUIRY_TYPE_LABELS,
  hasActiveInboxFilters,
  inboxFilterQuery,
  isInquiryStatus,
  isInquiryType,
  parseInboxFilters,
} from "@/lib/inquiry-workflow";

describe("inquiry status constants", () => {
  it("covers every status with a label", () => {
    for (const status of INQUIRY_STATUSES) {
      expect(INQUIRY_STATUS_LABELS[status]).toBeTruthy();
    }
    expect(Object.keys(INQUIRY_STATUS_LABELS)).toHaveLength(INQUIRY_STATUSES.length);
  });

  it("recognises valid statuses only", () => {
    expect(isInquiryStatus("NEW")).toBe(true);
    expect(isInquiryStatus("FOLLOW_UP")).toBe(true);
    expect(isInquiryStatus("nope")).toBe(false);
    expect(isInquiryStatus("")).toBe(false);
  });

  it("recognises inquiry types", () => {
    expect(INQUIRY_TYPES).toEqual(["listing", "contact"]);
    expect(isInquiryType("listing")).toBe(true);
    expect(isInquiryType("contact")).toBe(true);
    expect(isInquiryType("project")).toBe(false);
    expect(INQUIRY_TYPE_LABELS.listing).toBe("Listing");
    expect(INQUIRY_TYPE_LABELS.contact).toBe("Contact");
  });
});

describe("parseInboxFilters", () => {
  it("returns empty filters for missing params", () => {
    expect(parseInboxFilters(undefined)).toEqual({
      type: null,
      status: null,
      assignee: null,
      due: null,
    });
  });

  it("keeps only valid values", () => {
    expect(parseInboxFilters({ type: "contact", status: "OPEN", assignee: "me", due: "today" })).toEqual({
      type: "contact",
      status: "OPEN",
      assignee: "me",
      due: "today",
    });
    expect(parseInboxFilters({ type: "project", status: "nope", assignee: "other", due: "someday" })).toEqual({
      type: null,
      status: null,
      assignee: null,
      due: null,
    });
  });

  it("uses the first value of repeated params", () => {
    expect(parseInboxFilters({ status: ["CLOSED", "OPEN"] }).status).toBe("CLOSED");
  });

  it("detects active filters", () => {
    expect(hasActiveInboxFilters(parseInboxFilters(undefined))).toBe(false);
    expect(hasActiveInboxFilters(parseInboxFilters({ status: "NEW" }))).toBe(true);
    expect(hasActiveInboxFilters(parseInboxFilters({ assignee: "unassigned" }))).toBe(true);
  });
});

describe("inboxFilterQuery", () => {
  it("returns an empty string when nothing is set", () => {
    expect(inboxFilterQuery({})).toBe("");
  });

  it("serialises set filters", () => {
    expect(inboxFilterQuery({ type: "listing", status: "FOLLOW_UP" })).toBe("?type=listing&status=FOLLOW_UP");
    expect(inboxFilterQuery({ due: "overdue" })).toBe("?due=overdue");
  });
});
