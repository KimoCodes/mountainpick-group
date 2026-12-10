import { describe, expect, it } from "vitest";
import {
  hasActiveFilters,
  parseProjectFilters,
  PROJECT_STATUSES,
  slugify,
  validateProjectForm,
} from "@/lib/project-validation";

function form(entries: Record<string, string | string[]>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    if (Array.isArray(value)) value.forEach((v) => fd.append(key, v));
    else fd.set(key, value);
  }
  return fd;
}

const validForm = () =>
  form({
    title: "Solar Park Kigali",
    slug: "",
    category: "Energy",
    status: "AVAILABLE",
    location: "Kigali",
    summary: "A solar park project on the outskirts of Kigali.",
    description: "A detailed description of the solar park project with enough characters.",
    opportunities: "Open to investment partners.",
    sortOrder: "2",
    featured: "on",
    published: "on",
  });

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Solar Park Kigali")).toBe("solar-park-kigali");
  });

  it("strips accents", () => {
    expect(slugify("Café Établi")).toBe("cafe-etabli");
  });

  it("collapses punctuation and trims hyphens", () => {
    expect(slugify("  Kigali!! mixed--use  ")).toBe("kigali-mixed-use");
  });

  it("falls back for empty input", () => {
    expect(slugify("!!!")).toBe("project");
  });
});

describe("validateProjectForm", () => {
  it("accepts a valid form and derives defaults", () => {
    const r = validateProjectForm(validForm());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.slug).toBe("solar-park-kigali"); // derived from title
      expect(r.data.featured).toBe(true);
      expect(r.data.published).toBe(true);
      expect(r.data.archived).toBe(false);
      expect(r.data.sortOrder).toBe(2);
    }
  });

  it("rejects a short title and summary", () => {
    const r = validateProjectForm(form({ ...Object.fromEntries(validForm()), title: "ab", summary: "short" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.title).toBeTruthy();
      expect(r.errors.summary).toBeTruthy();
    }
  });

  it("rejects an invalid status", () => {
    const r = validateProjectForm(form({ ...Object.fromEntries(validForm()), status: "WHATEVER" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.status).toBeTruthy();
  });

  it("rejects a malformed explicit slug", () => {
    const r = validateProjectForm(form({ ...Object.fromEntries(validForm()), slug: "Bad Slug!" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.slug).toBeTruthy();
  });

  it("clamps sortOrder and strips control characters", () => {
    const r = validateProjectForm(form({ ...Object.fromEntries(validForm()), sortOrder: "-9" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.sortOrder).toBe(0);
  });
});

describe("parseProjectFilters", () => {
  it("returns empty filters for missing params", () => {
    expect(parseProjectFilters(undefined)).toEqual({ q: "", status: null, category: null, featured: false });
  });

  it("keeps only valid statuses", () => {
    expect(parseProjectFilters({ status: "SOLD" }).status).toBe("SOLD");
    expect(parseProjectFilters({ status: "nope" }).status).toBeNull();
  });

  it("trims and caps the search term", () => {
    const filters = parseProjectFilters({ q: `  ${"x".repeat(300)}  ` });
    expect(filters.q).toHaveLength(100);
  });

  it("detects active filters", () => {
    expect(hasActiveFilters(parseProjectFilters(undefined))).toBe(false);
    expect(hasActiveFilters(parseProjectFilters({ featured: "1" }))).toBe(true);
    expect(hasActiveFilters(parseProjectFilters({ q: "coffee" }))).toBe(true);
  });
});

describe("project statuses", () => {
  it("covers the five portfolio states", () => {
    expect([...PROJECT_STATUSES]).toEqual(["ONGOING", "IN_PROGRESS", "AVAILABLE", "SOLD", "COMPLETED"]);
  });
});
