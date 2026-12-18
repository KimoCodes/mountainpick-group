import { describe, expect, it } from "vitest";
import {
  validateAdminMessageForm,
  validateInquiryReplyForm,
} from "@/lib/admin-messaging-validation";

function form(entries: Record<string, string | string[]>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    if (Array.isArray(value)) {
      for (const item of value) fd.append(key, item);
    } else {
      fd.set(key, value);
    }
  }
  return fd;
}

describe("validateAdminMessageForm", () => {
  it("accepts a valid selected-user message", () => {
    const result = validateAdminMessageForm(
      form({
        subject: "Platform update",
        body: "We have improved the dashboard.",
        channel: "BOTH",
        audience: "SELECTED",
        recipientIds: ["user-1", "user-2"],
        isMarketing: "true",
      }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.recipientIds).toEqual(["user-1", "user-2"]);
      expect(result.data.isMarketing).toBe(true);
    }
  });

  it("rejects a missing recipient", () => {
    const result = validateAdminMessageForm(
      form({
        subject: "Platform update",
        body: "We have improved the dashboard.",
        channel: "EMAIL",
        audience: "ONE",
        recipientId: "",
      }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors.recipientId).toBeTruthy();
  });

  it("rejects oversized body content", () => {
    const result = validateAdminMessageForm(
      form({
        subject: "Platform update",
        body: "x".repeat(5001),
        channel: "IN_APP",
        audience: "ALL",
      }),
    );
    expect(result.ok).toBe(false);
  });
});

describe("validateInquiryReplyForm", () => {
  it("accepts a reply", () => {
    expect(
      validateInquiryReplyForm(
        form({
          subject: "Re: Your enquiry",
          body: "Thank you for your message. We can help with that.",
        }),
      ).ok,
    ).toBe(true);
  });

  it("rejects an empty reply", () => {
    expect(
      validateInquiryReplyForm(
        form({
          subject: "Re: Your enquiry",
          body: " ",
        }),
      ).ok,
    ).toBe(false);
  });
});
