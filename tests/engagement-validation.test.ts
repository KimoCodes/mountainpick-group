import { describe, expect, it } from "vitest";
import {
  ENGAGEMENT_STATUSES,
  ENGAGEMENT_STATUS_LABELS,
  MILESTONE_STATUSES,
  MILESTONE_STATUS_LABELS,
  INVOICE_STATUSES,
  INVOICE_STATUS_LABELS,
  isEngagementStatus,
  isMilestoneStatus,
  isInvoiceStatus,
  canDeleteInvoice,
  validateMilestoneForm,
  validateInvoiceForm,
  validateMessageBody,
  MESSAGE_MAX_LENGTH,
} from "@/lib/engagement-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

describe("engagement statuses", () => {
  it("labels and guards every engagement status", () => {
    for (const s of ENGAGEMENT_STATUSES) expect(ENGAGEMENT_STATUS_LABELS[s]).toBeTruthy();
    expect(isEngagementStatus("ACTIVE")).toBe(true);
    expect(isEngagementStatus("PAUSED")).toBe(false);
  });

  it("labels and guards every milestone status", () => {
    for (const s of MILESTONE_STATUSES) expect(MILESTONE_STATUS_LABELS[s]).toBeTruthy();
    expect(isMilestoneStatus("IN_PROGRESS")).toBe(true);
    expect(isMilestoneStatus("DONE")).toBe(false);
  });

  it("labels and guards every invoice status", () => {
    for (const s of INVOICE_STATUSES) expect(INVOICE_STATUS_LABELS[s]).toBeTruthy();
    expect(isInvoiceStatus("PAID")).toBe(true);
    expect(isInvoiceStatus("OVERDUE")).toBe(false);
  });

  it("allows deleting only draft invoices", () => {
    expect(canDeleteInvoice("DRAFT")).toBe(true);
    expect(canDeleteInvoice("SENT")).toBe(false);
    expect(canDeleteInvoice("PAID")).toBe(false);
    expect(canDeleteInvoice("VOID")).toBe(false);
  });
});

describe("validateMilestoneForm", () => {
  it("accepts a valid milestone with a due date", () => {
    const result = validateMilestoneForm(
      form({ title: "Database schema", description: "Tables + indexes", dueDate: "2027-02-15" }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.title).toBe("Database schema");
      expect(result.data.dueDate).toBeInstanceOf(Date);
    }
  });

  it("accepts a milestone without a due date", () => {
    const result = validateMilestoneForm(form({ title: "Kickoff workshop" }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.dueDate).toBeNull();
  });

  it("requires a title and rejects malformed dates", () => {
    const result = validateMilestoneForm(form({ title: "x", dueDate: "soon" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.title).toBeTruthy();
      expect(result.errors.dueDate).toBeTruthy();
    }
  });
});

describe("validateInvoiceForm", () => {
  it("accepts a valid invoice record", () => {
    const result = validateInvoiceForm(
      form({ amount: "5,000.00", currency: "USD", description: "Milestone 1", dueAt: "2027-03-01" }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.amount).toBe(5000);
      expect(result.data.currency).toBe("USD");
      expect(result.data.dueAt).toBeInstanceOf(Date);
    }
  });

  it("rejects zero, negative and non-numeric amounts", () => {
    for (const amount of ["0", "-5", "free", ""]) {
      const result = validateInvoiceForm(form({ amount, currency: "USD" }));
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.errors.amount).toBeTruthy();
    }
  });

  it("rejects unknown currencies", () => {
    const result = validateInvoiceForm(form({ amount: "100", currency: "XYZ" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.currency).toBeTruthy();
  });
});

describe("validateMessageBody", () => {
  it("accepts a normal message", () => {
    const result = validateMessageBody(form({ body: "The staging build is ready for review." }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.body).toContain("staging build");
  });

  it("rejects an empty body and over-long bodies", () => {
    expect(validateMessageBody(form({ body: "   " })).ok).toBe(false);
    expect(validateMessageBody(form({ body: "x".repeat(MESSAGE_MAX_LENGTH + 1) })).ok).toBe(false);
  });

  it("normalises line breaks and strips control characters", () => {
    const result = validateMessageBody(form({ body: "line one\r\nline two\u0007" }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.body).toBe("line one\nline two");
      expect(result.body).not.toContain("\u0007");
    }
  });
});
