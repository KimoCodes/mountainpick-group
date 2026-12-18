import { describe, expect, it } from "vitest";
import {
  formatKigaliTimestamp,
  renderAdminNotificationEmail,
} from "@/lib/admin-notifications";
import { escapeHtml, renderEmail } from "@/lib/email";

describe("admin notification email", () => {
  it("formats the event time in Africa/Kigali", () => {
    const formatted = formatKigaliTimestamp(new Date("2026-12-17T15:39:42Z"));
    expect(formatted).toContain("17 December 2026");
    expect(formatted).toContain("17:39");
  });

  it("includes event, actor, details, Kigali time and dashboard link", () => {
    const rendered = renderAdminNotificationEmail({
      type: "contact_inquiry",
      actor: "Ada <ada@example.com>",
      details: { Reference: "MP-TEST123", Subject: "A request" },
      href: "/admin/inquiries/contact/inquiry-id",
      occurredAt: new Date("2026-12-17T15:39:42Z"),
    });
    expect(rendered.subject).toContain("Contact enquiry");
    expect(rendered.html).toContain("Ada");
    expect(rendered.html).toContain("MP-TEST123");
    expect(rendered.html).toContain("Africa/Kigali");
    expect(rendered.html).toContain("/admin/inquiries/contact/inquiry-id");
  });

  it("escapes malicious user content in HTML", () => {
    const malicious = '<script>alert("x")</script>';
    expect(escapeHtml(malicious)).toBe("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    const rendered = renderEmail({
      eyebrow: "Test",
      title: malicious,
      intro: malicious,
      message: malicious,
    });
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).toContain("&lt;script&gt;");
  });
});
