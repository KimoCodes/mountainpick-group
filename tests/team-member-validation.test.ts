import { describe, expect, it } from "vitest";
import {
  slugifyTeamMember,
  validateTeamMemberForm,
} from "@/lib/team-member-validation";

function form(data: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(data)) fd.set(key, value);
  return fd;
}

const VALID = {
  name: "Jane Doe",
  slug: "",
  role: "Product & Engineering",
  description: "Jane leads product development and helps turn ideas into reliable software.",
  bio: "Jane brings practical product and engineering experience to Tensorafrica. She helps shape useful products, works closely with teams, and supports responsible delivery.",
  sortOrder: "5",
  published: "on",
};

describe("slugifyTeamMember", () => {
  it("creates a URL-safe slug", () => {
    expect(slugifyTeamMember("Chloé Niyonsaba")).toBe("chloe-niyonsaba");
  });
});

describe("validateTeamMemberForm", () => {
  it("accepts a complete member and derives its slug", () => {
    const result = validateTeamMemberForm(form(VALID));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.slug).toBe("jane-doe");
      expect(result.data.sortOrder).toBe(5);
      expect(result.data.published).toBe(true);
    }
  });

  it("rejects incomplete profile content", () => {
    const result = validateTeamMemberForm(
      form({ ...VALID, name: "J", role: "", description: "short", bio: "short" }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.role).toBeTruthy();
      expect(result.errors.description).toBeTruthy();
      expect(result.errors.bio).toBeTruthy();
    }
  });
});
