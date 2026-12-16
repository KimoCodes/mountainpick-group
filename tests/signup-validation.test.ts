import { describe, expect, it } from "vitest";
import { validateSignup, SIGNUP_MIN_PASSWORD } from "@/lib/signup-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  password: "correct-horse-battery",
  role: "developer",
};

describe("validateSignup", () => {
  it("accepts a valid submission and normalises the email", () => {
    const result = validateSignup(form({ ...valid, email: "  Ada@Example.COM " }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.values.email).toBe("ada@example.com");
      expect(result.values.role).toBe("developer");
      expect(result.values.name).toBe("Ada Lovelace");
    }
  });

  it("requires every field", () => {
    const result = validateSignup(form({}));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.email).toBeTruthy();
      expect(result.errors.password).toBeTruthy();
      expect(result.errors.role).toBeTruthy();
    }
  });

  it("rejects malformed emails", () => {
    const result = validateSignup(form({ ...valid, email: "not-an-email" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.email).toBeTruthy();
  });

  it(`rejects passwords shorter than ${SIGNUP_MIN_PASSWORD} characters`, () => {
    const result = validateSignup(form({ ...valid, password: "short1" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.password).toContain(String(SIGNUP_MIN_PASSWORD));
  });

  it("rejects staff roles and unknown roles without echoing them back", () => {
    for (const role of ["admin", "staff", "editor", "root", ""]) {
      const result = validateSignup(form({ ...valid, role }));
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.role).toBeTruthy();
        expect(JSON.stringify(result.errors)).not.toContain(role === "" ? "undefined" : role);
      }
    }
  });

  it("accepts every self-signup role", () => {
    for (const role of ["client", "developer", "buyer", "investor"]) {
      const result = validateSignup(form({ ...valid, role }));
      expect(result.ok).toBe(true);
    }
  });

  it("caps absurdly long names", () => {
    const result = validateSignup(form({ ...valid, name: "x".repeat(101) }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.name).toBeTruthy();
  });
});
