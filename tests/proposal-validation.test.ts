import { describe, expect, it } from "vitest";
import {
  PROPOSAL_STATUSES,
  PROPOSAL_STATUS_LABELS,
  isProposalStatus,
  canSendProposal,
  canWithdrawProposal,
  canRespondToProposal,
  validateProposalForm,
} from "@/lib/proposal-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

const valid = {
  summary: "Design and build the warehouse app with barcode scanning and reporting.",
  amount: "24500.50",
  currency: "USD",
  validUntil: "2027-01-31",
  notes: "Two payment milestones; source code transfers on final payment.",
};

describe("proposal statuses", () => {
  it("labels and guards every status", () => {
    for (const s of PROPOSAL_STATUSES) expect(PROPOSAL_STATUS_LABELS[s]).toBeTruthy();
    expect(isProposalStatus("SENT")).toBe(true);
    expect(isProposalStatus("MAYBE")).toBe(false);
  });

  it("only lets staff send while the request is open and nothing is pending", () => {
    expect(canSendProposal("SUBMITTED", false)).toBe(true);
    expect(canSendProposal("IN_REVIEW", false)).toBe(true);
    expect(canSendProposal("DECLINED", false)).toBe(true);
    expect(canSendProposal("SUBMITTED", true)).toBe(false);
    expect(canSendProposal("PROPOSED", false)).toBe(false);
    expect(canSendProposal("ACCEPTED", false)).toBe(false);
    expect(canSendProposal("CLOSED", false)).toBe(false);
  });

  it("lets only a pending proposal be withdrawn or responded to", () => {
    expect(canWithdrawProposal("SENT")).toBe(true);
    expect(canWithdrawProposal("DECLINED")).toBe(false);
    expect(canRespondToProposal("SENT")).toBe(true);
    expect(canRespondToProposal("ACCEPTED")).toBe(false);
    expect(canRespondToProposal("WITHDRAWN")).toBe(false);
  });
});

describe("validateProposalForm", () => {
  it("accepts a valid proposal and rounds the amount to cents", () => {
    const result = validateProposalForm(form({ ...valid, amount: "24500.505" }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.amount).toBe(24500.51);
      expect(result.data.currency).toBe("USD");
      expect(result.data.validUntil).toBeInstanceOf(Date);
      expect(result.data.notes).toContain("source code");
    }
  });

  it("accepts a blank valid-until date", () => {
    const result = validateProposalForm(form({ ...valid, validUntil: "" }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.validUntil).toBeNull();
  });

  it("requires a scope summary and a positive amount", () => {
    const result = validateProposalForm(form({ ...valid, summary: "short", amount: "0" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.summary).toBeTruthy();
      expect(result.errors.amount).toBeTruthy();
    }
  });

  it("rejects non-numeric amounts and unknown currencies", () => {
    const result = validateProposalForm(form({ ...valid, amount: "free", currency: "XYZ" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.amount).toBeTruthy();
      expect(result.errors.currency).toBeTruthy();
    }
  });

  it("rejects a malformed date but keeps the raw value for redisplay", () => {
    const result = validateProposalForm(form({ ...valid, validUntil: "31/01/2027" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.validUntil).toBeTruthy();
      expect(result.values.validUntil).toBe("31/01/2027");
    }
  });

  it("normalises amount input with spaces and thousands separators", () => {
    const result = validateProposalForm(form({ ...valid, amount: " 24,500.50 " }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.amount).toBe(24500.5);
  });
});
