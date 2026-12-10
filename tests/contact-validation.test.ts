import { describe, it, expect } from "vitest";
import { validateEnquiry } from "@/lib/contact-validation";

function form(overrides: Record<string, string> = {}, omit: string[] = []) {
  const base: Record<string, string> = {
    name: "  Amina Uwase ",
    organisation: "Example Ltd",
    email: "Amina@Example.com",
    category: "Strategic partnership",
    subject: "Introduction",
    message: "We would like to discuss a possible partnership.",
    consent: "on",
  };
  const fd = new FormData();
  for (const [k, v] of Object.entries({ ...base, ...overrides })) if (!omit.includes(k)) fd.set(k, v);
  return fd;
}

describe("validateEnquiry", () => {
  it("accepts a valid enquiry and normalises it", () => {
    const r = validateEnquiry(form());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.name).toBe("Amina Uwase");
      expect(r.data.email).toBe("amina@example.com");
    }
  });

  it("rejects malformed emails", () => {
    for (const email of ["", "bad", "bad@", "a@b", "a b@c.com", "a@b.com, c@d.com"]) {
      const r = validateEnquiry(form({ email }));
      expect(r.ok, email).toBe(false);
    }
  });

  it("requires consent", () => {
    const r = validateEnquiry(form({}, ["consent"]));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.consent).toBeDefined();
  });

  it("rejects categories outside the allowed list", () => {
    expect(validateEnquiry(form({ category: "Something else" })).ok).toBe(false);
  });

  it("strips line breaks from single-line fields (header injection)", () => {
    const r = validateEnquiry(form({ subject: "Hello\r\nBcc: attacker@example.com" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.subject).not.toMatch(/[\r\n]/);
  });

  it("caps message length at 5000 characters", () => {
    const r = validateEnquiry(form({ message: "x".repeat(9000) }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.message.length).toBe(5000);
  });

  it("rejects too-short required fields", () => {
    const r = validateEnquiry(form({ name: "A", subject: "Hi", message: "short" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors)).toEqual(expect.arrayContaining(["name", "subject", "message"]));
  });
});
