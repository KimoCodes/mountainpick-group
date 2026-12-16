/**
 * Developer profile form validation (marketplace line).
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */

export const PROFILE_LIMITS = {
  headline: 80,
  bio: 2000,
  location: 120,
  url: 300,
  skill: 40,
  maxSkills: 12,
  headlineMin: 5,
  bioMin: 20,
} as const;

const URL_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export type ProfileFormField = "headline" | "bio" | "skills" | "location" | "website" | "github" | "linkedin";

export type ProfileFormValues = {
  headline: string;
  bio: string;
  skills: string[];
  location: string;
  website: string;
  github: string;
  linkedin: string;
};

export type ProfileFormErrors = Partial<Record<ProfileFormField, string>>;

export type ProfileFormResult =
  | { ok: true; data: ProfileFormValues }
  | { ok: false; errors: ProfileFormErrors; values: ProfileFormValues };

function clean(value: FormDataEntryValue | null, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Splits comma/newline separated skills into a trimmed, deduped list (capped). */
export function parseSkills(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,\n]/)) {
    const skill = part.trim().replace(/\s+/g, " ").slice(0, PROFILE_LIMITS.skill);
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(skill);
    if (out.length >= PROFILE_LIMITS.maxSkills) break;
  }
  return out;
}

function checkOptionalUrl(value: string): boolean {
  return value === "" || URL_RE.test(value);
}

/** Validates the dashboard profile editor. Skills arrive as one comma-separated string. */
export function validateProfileForm(form: FormData): ProfileFormResult {
  const skillsRaw = typeof form.get("skills") === "string" ? String(form.get("skills")).slice(0, 1000) : "";
  const values: ProfileFormValues = {
    headline: clean(form.get("headline"), PROFILE_LIMITS.headline),
    bio: clean(form.get("bio"), PROFILE_LIMITS.bio),
    skills: parseSkills(skillsRaw),
    location: clean(form.get("location"), PROFILE_LIMITS.location),
    website: clean(form.get("website"), PROFILE_LIMITS.url),
    github: clean(form.get("github"), PROFILE_LIMITS.url),
    linkedin: clean(form.get("linkedin"), PROFILE_LIMITS.url),
  };

  const errors: ProfileFormErrors = {};
  if (values.headline.length < PROFILE_LIMITS.headlineMin) {
    errors.headline = `Enter a headline of at least ${PROFILE_LIMITS.headlineMin} characters.`;
  }
  if (values.bio.length < PROFILE_LIMITS.bioMin) {
    errors.bio = `Write at least ${PROFILE_LIMITS.bioMin} characters about yourself.`;
  }
  if (!checkOptionalUrl(values.website)) errors.website = "Enter a full URL starting with http:// or https://.";
  if (!checkOptionalUrl(values.github)) errors.github = "Enter a full URL starting with http:// or https://.";
  if (!checkOptionalUrl(values.linkedin)) errors.linkedin = "Enter a full URL starting with http:// or https://.";

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}
