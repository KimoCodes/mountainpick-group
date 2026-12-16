import { describe, expect, it } from "vitest";
import { PROFILE_LIMITS, parseSkills, validateProfileForm } from "@/lib/profile-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

const valid = {
  headline: "Full-stack developer in Kigali",
  bio: "I build web applications with TypeScript, React and PostgreSQL for startups across East Africa.",
  skills: "React, TypeScript, PostgreSQL",
  location: "Kigali, Rwanda",
  website: "https://example.com",
  github: "https://github.com/example",
  linkedin: "https://linkedin.com/in/example",
};

describe("parseSkills", () => {
  it("splits on commas and newlines, trims and dedupes", () => {
    expect(parseSkills("React,  Node\nPostgres, react")).toEqual(["React", "Node", "Postgres"]);
  });

  it("caps at the maximum skill count", () => {
    const many = Array.from({ length: 20 }, (_, i) => `Skill${i}`).join(", ");
    expect(parseSkills(many)).toHaveLength(PROFILE_LIMITS.maxSkills);
  });

  it("ignores empty parts", () => {
    expect(parseSkills(" , ,, ")).toEqual([]);
  });
});

describe("validateProfileForm", () => {
  it("accepts a valid profile", () => {
    const result = validateProfileForm(form(valid));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.skills).toEqual(["React", "TypeScript", "PostgreSQL"]);
      expect(result.data.headline).toBe(valid.headline);
    }
  });

  it("rejects a short headline and short bio", () => {
    const result = validateProfileForm(form({ ...valid, headline: "Hi", bio: "Too short." }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.headline).toBeTruthy();
      expect(result.errors.bio).toBeTruthy();
      expect(result.values.headline).toBe("Hi");
    }
  });

  it("rejects malformed URLs but allows empty ones", () => {
    const bad = validateProfileForm(form({ ...valid, website: "not-a-url" }));
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.website).toBeTruthy();

    const empty = validateProfileForm(form({ ...valid, website: "", github: "", linkedin: "" }));
    expect(empty.ok).toBe(true);
  });

  it("keeps unknown fields out of the result", () => {
    const result = validateProfileForm(form({ ...valid, admin: "true" }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(Object.keys(result.data).sort()).toEqual(["bio", "github", "headline", "linkedin", "location", "skills", "website"]);
  });
});
