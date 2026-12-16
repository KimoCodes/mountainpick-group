import { describe, expect, it } from "vitest";
import {
  ROLES,
  STAFF_ROLES,
  SELF_SIGNUP_ROLES,
  ROLE_LABELS,
  SELF_SIGNUP_ROLE_LABELS,
  isRole,
  isStaffRole,
  isSelfSignupRole,
  homeForRole,
} from "@/lib/roles";

describe("role model", () => {
  it("defines exactly the six platform roles", () => {
    expect([...ROLES].sort()).toEqual(
      ["admin", "buyer", "client", "developer", "investor", "staff"].sort(),
    );
  });

  it("keeps staff roles inside the role list", () => {
    for (const role of STAFF_ROLES) expect(ROLES).toContain(role);
  });

  it("keeps self-signup roles inside the role list and excludes staff", () => {
    for (const role of SELF_SIGNUP_ROLES) {
      expect(ROLES).toContain(role);
      expect(isStaffRole(role)).toBe(false);
    }
  });

  it("labels every role", () => {
    for (const role of ROLES) expect(ROLE_LABELS[role]).toBeTruthy();
    for (const role of SELF_SIGNUP_ROLES) expect(SELF_SIGNUP_ROLE_LABELS[role]).toBeTruthy();
  });

  it("guards unknown values", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("editor")).toBe(false);
    expect(isRole(undefined)).toBe(false);
    expect(isRole(42)).toBe(false);
    expect(isStaffRole("staff")).toBe(true);
    expect(isStaffRole("client")).toBe(false);
    expect(isSelfSignupRole("developer")).toBe(true);
    expect(isSelfSignupRole("admin")).toBe(false);
  });

  it("routes staff home to the admin panel and everyone else to the dashboard", () => {
    expect(homeForRole("admin")).toBe("/admin");
    expect(homeForRole("staff")).toBe("/admin");
    expect(homeForRole("client")).toBe("/dashboard");
    expect(homeForRole("developer")).toBe("/dashboard");
    expect(homeForRole("buyer")).toBe("/dashboard");
    expect(homeForRole("investor")).toBe("/dashboard");
    expect(homeForRole(undefined)).toBe("/dashboard");
    expect(homeForRole("nonsense")).toBe("/dashboard");
  });
});
