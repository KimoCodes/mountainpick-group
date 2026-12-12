import { describe, expect, it } from "vitest";
import {
  hasActivePartnerFilters,
  isValidWebsite,
  parsePartnerFilters,
  slugify,
  validatePartnerForm,
} from "@/lib/partner-validation";

function form(data: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(data)) fd.set(key, value);
  return fd;
}

const VALID = {
  name: "Acme Logistics Ltd",
  slug: "",
  website: "https://acme-logistics.example.com",
  category: "Strategic partner",
  collaborationType: "Distribution",
  description: "Regional freight and warehousing operator supporting joint distribution across East Africa.",
  sortOrder: "10",
  featured: "on",
  published: "on",
};

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Acme Logistics Ltd")).toBe("acme-logistics-ltd");
  });

  it("strips accents", () => {
    expect(slugify("Café du Nord")).toBe("cafe-du-nord");
  });

  it("falls back for empty input", () => {
    expect(slugify("!!!")).toBe("partner");
  });
});

describe("isValidWebsite", () => {
  it("accepts http and https URLs", () => {
    expect(isValidWebsite("https://example.com")).toBe(true);
    expect(isValidWebsite("http://example.com/partners")).toBe(true);
  });

  it("rejects non-http schemes and junk", () => {
    expect(isValidWebsite("javascript:alert(1)")).toBe(false);
    expect(isValidWebsite("ftp://example.com")).toBe(false);
    expect(isValidWebsite("example.com")).toBe(false);
    expect(isValidWebsite("https://has space.com")).toBe(false);
    expect(isValidWebsite("")).toBe(false);
  });
});

describe("validatePartnerForm", () => {
  it("accepts a complete partner and derives the slug", () => {
    const result = validatePartnerForm(form(VALID));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.slug).toBe("acme-logistics-ltd");
      expect(result.data.website).toBe("https://acme-logistics.example.com");
      expect(result.data.sortOrder).toBe(10);
      expect(result.data.featured).toBe(true);
      expect(result.data.published).toBe(true);
    }
  });

  it("keeps an explicitly provided slug", () => {
    const result = validatePartnerForm(form({ ...VALID, slug: "acme" }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.slug).toBe("acme");
  });

  it("rejects a short name", () => {
    const result = validatePartnerForm(form({ ...VALID, name: "A" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.name).toBeTruthy();
  });

  it("rejects an invalid slug", () => {
    const result = validatePartnerForm(form({ ...VALID, slug: "Not_A_Slug!" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.slug).toBeTruthy();
  });

  it("rejects a short category and description", () => {
    const result = validatePartnerForm(form({ ...VALID, category: "x", description: "too short" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.category).toBeTruthy();
      expect(result.errors.description).toBeTruthy();
    }
  });

  it("rejects an invalid website but allows an empty one", () => {
    const bad = validatePartnerForm(form({ ...VALID, website: "not-a-url" }));
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.website).toBeTruthy();

    const empty = validatePartnerForm(form({ ...VALID, website: "" }));
    expect(empty.ok).toBe(true);
    if (empty.ok) expect(empty.data.website).toBe("");
  });

  it("clamps sortOrder to a safe integer", () => {
    const result = validatePartnerForm(form({ ...VALID, sortOrder: "-4" }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.sortOrder).toBe(0);

    const junk = validatePartnerForm(form({ ...VALID, sortOrder: "abc" }));
    expect(junk.ok).toBe(true);
    if (junk.ok) expect(junk.data.sortOrder).toBe(0);
  });
});

describe("parsePartnerFilters", () => {
  it("normalises raw search params", () => {
    const filters = parsePartnerFilters({ q: "  logistics  ", category: "Supplier", featured: "1" });
    expect(filters).toEqual({ q: "logistics", category: "Supplier", featured: true });
  });

  it("clears invalid values and defaults when absent", () => {
    expect(parsePartnerFilters(undefined)).toEqual({ q: "", category: null, featured: false });
    expect(parsePartnerFilters({ featured: "yes" }).featured).toBe(false);
  });

  it("detects active filters", () => {
    expect(hasActivePartnerFilters(parsePartnerFilters(undefined))).toBe(false);
    expect(hasActivePartnerFilters(parsePartnerFilters({ q: "x" }))).toBe(true);
    expect(hasActivePartnerFilters(parsePartnerFilters({ category: "Supplier" }))).toBe(true);
  });
});
