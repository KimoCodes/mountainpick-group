import { describe, expect, it } from "vitest";
import {
  formatPrice,
  hasActiveFilters,
  parseListingFilters,
  LISTING_CONDITIONS,
  LISTING_STATUSES,
  LISTING_KINDS,
  LISTING_KIND_LABELS,
  isListingKind,
  slugify,
  validateListingForm,
  validateListingInquiry,
  validateProductTiersJson,
  validateProductUpdateForm,
} from "@/lib/listing-validation";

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
    title: "Arabica Green Coffee",
    slug: "",
    category: "Businesses and projects",
    status: "ACTIVE",
    condition: "NEW",
    kind: "CLASSIFIED",
    price: "4200.50",
    currency: "USD",
    quantity: "20 MT",
    location: "Kigali",
    summary: "Washed Bourbon arabica green coffee in GrainPro bags.",
    description: "A detailed description of the coffee listing with enough characters to pass validation.",
    sortOrder: "1",
    featured: "on",
    published: "on",
  });

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Arabica Green Coffee")).toBe("arabica-green-coffee");
  });

  it("strips accents", () => {
    expect(slugify("Café Établi")).toBe("cafe-etabli");
  });

  it("falls back for empty input", () => {
    expect(slugify("!!!")).toBe("listing");
  });
});

describe("validateListingForm", () => {
  it("accepts a valid form and derives defaults", () => {
    const r = validateListingForm(validForm());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.slug).toBe("arabica-green-coffee");
      expect(r.data.condition).toBe("NEW");
      expect(r.data.currency).toBe("USD");
      expect(r.data.featured).toBe(true);
      expect(r.data.published).toBe(true);
      expect(r.data.archived).toBe(false);
      expect(r.data.sortOrder).toBe(1);
    }
  });

  it("accepts an empty price (price on request)", () => {
    const r = validateListingForm(form({ ...Object.fromEntries(validForm()), price: "" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.price).toBe("");
  });

  it("rejects a malformed price", () => {
    for (const bad of ["abc", "12.345", "-5", "1e5"]) {
      const r = validateListingForm(form({ ...Object.fromEntries(validForm()), price: bad }));
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.price).toBeTruthy();
    }
  });

  it("rejects a short title and summary", () => {
    const r = validateListingForm(form({ ...Object.fromEntries(validForm()), title: "ab", summary: "short" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.title).toBeTruthy();
      expect(r.errors.summary).toBeTruthy();
    }
  });

  it("rejects an invalid status and defaults an unknown condition", () => {
    const badStatus = validateListingForm(
      form({ ...Object.fromEntries(validForm()), condition: "WHATEVER", status: "NOPE" }),
    );
    expect(badStatus.ok).toBe(false);
    if (!badStatus.ok) expect(badStatus.errors.status).toBeTruthy();

    const badCondition = validateListingForm(form({ ...Object.fromEntries(validForm()), condition: "WHATEVER" }));
    expect(badCondition.ok).toBe(true);
    if (badCondition.ok) expect(badCondition.data.condition).toBe("USED");
  });

  it("only accepts the platform's listing categories", () => {
    const rejected = validateListingForm(form({ ...Object.fromEntries(validForm()), category: "Agriculture" }));
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) expect(rejected.errors.category).toBeTruthy();

    const accepted = validateListingForm(
      form({ ...Object.fromEntries(validForm()), category: "Software and programs" }),
    );
    expect(accepted.ok).toBe(true);
  });

  it("rejects an invalid currency", () => {
    const r = validateListingForm(form({ ...Object.fromEntries(validForm()), currency: "XYZ" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.currency).toBeTruthy();
  });

  it("clamps sortOrder", () => {
    const r = validateListingForm(form({ ...Object.fromEntries(validForm()), sortOrder: "-9" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.sortOrder).toBe(0);
  });
});

describe("validateListingInquiry", () => {
  it("accepts a valid inquiry", () => {
    const r = validateListingInquiry(
      form({ name: "Jane Doe", email: "jane@company.com", phone: "+250 788 000 000", message: "I would like 5 bags, please." }),
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.email).toBe("jane@company.com");
  });

  it("rejects missing name, bad email and a short message", () => {
    const r = validateListingInquiry(form({ name: "", email: "not-an-email", message: "hi" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.name).toBeTruthy();
      expect(r.errors.email).toBeTruthy();
      expect(r.errors.message).toBeTruthy();
    }
  });

  it("treats phone as optional", () => {
    const r = validateListingInquiry(form({ name: "Jane", email: "jane@company.com", message: "Interested in this listing." }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.phone).toBe("");
  });
});

describe("parseListingFilters", () => {
  it("returns empty filters for missing params", () => {
    expect(parseListingFilters(undefined)).toEqual({ q: "", category: null, kind: null });
  });

  it("keeps only valid categories", () => {
    expect(parseListingFilters({ category: "Businesses and projects" }).category).toBe("Businesses and projects");
    expect(parseListingFilters({ category: "Agriculture" }).category).toBeNull();
  });

  it("keeps only valid kinds", () => {
    expect(parseListingFilters({ kind: "PRODUCT" }).kind).toBe("PRODUCT");
    expect(parseListingFilters({ kind: "SERVICE" }).kind).toBeNull();
  });

  it("detects active filters", () => {
    expect(hasActiveFilters(parseListingFilters(undefined))).toBe(false);
    expect(hasActiveFilters(parseListingFilters({ category: "Software and programs" }))).toBe(true);
    expect(hasActiveFilters(parseListingFilters({ q: "coffee" }))).toBe(true);
    expect(hasActiveFilters(parseListingFilters({ kind: "PRODUCT" }))).toBe(true);
  });
});

describe("formatPrice", () => {
  it("formats USD amounts", () => {
    expect(formatPrice("4200", "USD")).toContain("4,200");
    expect(formatPrice(690.5, "USD")).toContain("690.50");
  });

  it("returns null for missing or invalid amounts", () => {
    expect(formatPrice(null, "USD")).toBeNull();
    expect(formatPrice("", "USD")).toBeNull();
    expect(formatPrice("abc", "USD")).toBeNull();
  });
});

describe("listing constants", () => {
  it("covers four conditions and two statuses", () => {
    expect([...LISTING_CONDITIONS]).toEqual(["NEW", "LIKE_NEW", "USED", "REFURBISHED"]);
    expect([...LISTING_STATUSES]).toEqual(["ACTIVE", "SOLD"]);
  });

  it("covers both listing kinds with labels", () => {
    expect([...LISTING_KINDS]).toEqual(["CLASSIFIED", "PRODUCT"]);
    expect(LISTING_KIND_LABELS.CLASSIFIED).toBeTruthy();
    expect(LISTING_KIND_LABELS.PRODUCT).toBeTruthy();
    expect(isListingKind("PRODUCT")).toBe(true);
    expect(isListingKind("SERVICE")).toBe(false);
  });
});

describe("product listing fields", () => {
  it("defaults kind to CLASSIFIED when the field is missing or unknown", () => {
    for (const kind of ["", "NOPE"]) {
      const r = validateListingForm(form({ ...Object.fromEntries(validForm()), kind }));
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data.kind).toBe("CLASSIFIED");
    }
  });

  it("accepts valid product fields", () => {
    const r = validateListingForm(
      form({
        ...Object.fromEntries(validForm()),
        kind: "PRODUCT",
        demoUrl: "https://demo.example.com/app",
        licenseTerms: "Single seat, perpetual use.",
        version: "1.4.2",
      }),
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.kind).toBe("PRODUCT");
      expect(r.data.demoUrl).toBe("https://demo.example.com/app");
      expect(r.data.version).toBe("1.4.2");
    }
  });

  it("rejects a malformed demo URL", () => {
    for (const bad of ["demo.example.com", "ftp://x.example", "javascript:alert(1)"]) {
      const r = validateListingForm(form({ ...Object.fromEntries(validForm()), kind: "PRODUCT", demoUrl: bad }));
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.demoUrl).toBeTruthy();
    }
  });

  it("uses the provided default condition when the field is absent", () => {
    const r = validateListingForm(form({ ...Object.fromEntries(validForm()), condition: "" }), {
      defaultCondition: "LIKE_NEW",
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.condition).toBe("LIKE_NEW");
  });
});

describe("validateProductTiersJson", () => {
  const row = (over: Record<string, string> = {}) => ({
    id: "",
    name: "Pro",
    price: "49.99",
    currency: "USD",
    description: "",
    ...over,
  });

  it("returns no rows for an empty payload", () => {
    expect(validateProductTiersJson(null)).toEqual({ ok: true, rows: [] });
    expect(validateProductTiersJson("")).toEqual({ ok: true, rows: [] });
  });

  it("parses valid rows and drops empty slots", () => {
    const payload = JSON.stringify([row(), row({ id: "", name: "", price: "" })]);
    const r = validateProductTiersJson(payload);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.rows).toHaveLength(1);
  });

  it("rejects malformed JSON and non-arrays", () => {
    expect(validateProductTiersJson("{not json").ok).toBe(false);
    expect(validateProductTiersJson('"nope"').ok).toBe(false);
  });

  it("rejects a short name or bad price with row errors", () => {
    const payload = JSON.stringify([row({ name: "x" }), row({ price: "abc" })]);
    const r = validateProductTiersJson(payload);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toContain("correct");
      expect(r.rowErrors?.[0]?.name).toBeTruthy();
      expect(r.rowErrors?.[1]?.price).toBeTruthy();
    }
  });

  it("rejects too many tiers", () => {
    const payload = JSON.stringify(Array.from({ length: 7 }, (_, i) => row({ name: `Tier ${i}` })));
    const r = validateProductTiersJson(payload);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("at most 6");
  });

  it("rejects an unknown currency", () => {
    const r = validateProductTiersJson(JSON.stringify([row({ currency: "GBP" })]));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.rowErrors?.[0]?.currency).toBeTruthy();
  });
});

describe("validateProductUpdateForm", () => {
  it("accepts a valid changelog entry", () => {
    const r = validateProductUpdateForm(form({ version: "1.1.0", notes: "Fixed export bug and improved search." }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.version).toBe("1.1.0");
  });

  it("rejects a missing version and short notes", () => {
    const r = validateProductUpdateForm(form({ version: "", notes: "too short" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.version).toBeTruthy();
      expect(r.errors.notes).toBeTruthy();
    }
  });
});
