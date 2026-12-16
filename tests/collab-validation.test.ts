import { describe, expect, it } from "vitest";
import {
  AGREEMENT_TEXT,
  COLLAB_LIMITS,
  COLLAB_TERMS,
  parseCollabList,
  validateChatMessageForm,
  validateCollabProjectForm,
  validateCollabRequestForm,
  validateReportForm,
} from "@/lib/collab-validation";

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

const validProject = {
  title: "Open-source dispatch tracker",
  summary: "A dispatch and delivery tracker we want to build with other developers.",
  description:
    "We are looking for collaborators to build a dispatch and delivery tracking application for small logistics teams in East Africa.",
  roles: "Backend developer, UI designer",
  skills: "React, PostgreSQL, Node.js",
  terms: "REVENUE_SHARE",
  termsNote: "60/40 split between owner and active collaborators, reviewed monthly.",
};

describe("parseCollabList", () => {
  it("splits on commas and newlines, trims and dedupes", () => {
    expect(parseCollabList("Designer,  Backend\nQA, designer", 8)).toEqual(["Designer", "Backend", "QA"]);
  });

  it("caps at the given maximum", () => {
    const many = Array.from({ length: 20 }, (_, i) => `Role ${i}`).join(", ");
    expect(parseCollabList(many, 8)).toHaveLength(8);
  });

  it("ignores empty parts", () => {
    expect(parseCollabList(" , \n ,Node,", 8)).toEqual(["Node"]);
  });
});

describe("validateCollabProjectForm", () => {
  it("accepts a valid project", () => {
    const result = validateCollabProjectForm(form(validProject));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.terms).toBe("REVENUE_SHARE");
      expect(result.data.roles).toEqual(["Backend developer", "UI designer"]);
      expect(result.data.skills).toEqual(["React", "PostgreSQL", "Node.js"]);
    }
  });

  it("rejects a short title and summary", () => {
    const result = validateCollabProjectForm(form({ ...validProject, title: "ab", summary: "too short" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.title).toBeTruthy();
      expect(result.errors.summary).toBeTruthy();
    }
  });

  it("rejects an unknown terms value by falling back with an error", () => {
    const result = validateCollabProjectForm(form({ ...validProject, terms: "equity" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.terms).toBeTruthy();
  });

  it("keeps typed values on failure", () => {
    const result = validateCollabProjectForm(form({ ...validProject, title: "x" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.values.summary).toBe(validProject.summary);
  });

  it("caps role and skill lists", () => {
    const roles = Array.from({ length: 12 }, (_, i) => `Role ${i}`).join(", ");
    const skills = Array.from({ length: 20 }, (_, i) => `Skill ${i}`).join(", ");
    const result = validateCollabProjectForm(form({ ...validProject, roles, skills }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.roles).toHaveLength(COLLAB_LIMITS.maxRoles);
      expect(result.data.skills).toHaveLength(COLLAB_LIMITS.maxSkills);
    }
  });
});

describe("validateCollabRequestForm", () => {
  it("accepts a proper introduction", () => {
    const result = validateCollabRequestForm(form({ message: "I am a backend developer with six years of Go and PostgreSQL experience." }));
    expect(result.ok).toBe(true);
  });

  it("rejects a message below the minimum", () => {
    const result = validateCollabRequestForm(form({ message: "hi" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.message).toBeTruthy();
  });
});

describe("validateChatMessageForm", () => {
  it("accepts a non-empty message", () => {
    expect(validateChatMessageForm(form({ body: "Hello team" })).ok).toBe(true);
  });

  it("rejects an empty message", () => {
    const result = validateChatMessageForm(form({ body: "   " }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.body).toBeTruthy();
  });
});

describe("validateReportForm", () => {
  it("accepts a known reason with details", () => {
    const result = validateReportForm(form({ reason: "scam", details: "This account asked me to pay outside the platform." }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.reason).toBe("scam");
  });

  it("rejects a missing reason", () => {
    const result = validateReportForm(form({ reason: "", details: "This account asked me to pay outside the platform." }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.reason).toBeTruthy();
  });

  it("rejects short details", () => {
    const result = validateReportForm(form({ reason: "spam", details: "bad" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.details).toBeTruthy();
  });
});

describe("AGREEMENT_TEXT", () => {
  it("covers ownership, confidentiality and revenue share", () => {
    expect(AGREEMENT_TEXT).toContain("Ownership");
    expect(AGREEMENT_TEXT).toContain("Confidentiality");
    expect(AGREEMENT_TEXT).toContain("Revenue share");
  });

  it("mentions every collaboration term", () => {
    expect(COLLAB_TERMS).toEqual(["VOLUNTEER", "PAID", "REVENUE_SHARE"]);
  });
});
