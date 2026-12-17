export const TEAM_MEMBER_LIMITS = {
  name: 100,
  slug: 80,
  role: 100,
  description: 500,
  bio: 10_000,
} as const;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyTeamMember(input: string): string {
  const base = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, TEAM_MEMBER_LIMITS.slug)
    .replace(/-+$/g, "");
  return base || "team-member";
}

function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let text = value.normalize("NFC").replace(/\r\n?/g, "\n");
  text = multiline
    ? text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : text.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return text.trim().slice(0, max);
}

export type TeamMemberFormValues = {
  name: string;
  slug: string;
  role: string;
  description: string;
  bio: string;
  sortOrder: number;
  published: boolean;
};

export type TeamMemberFormErrors = Partial<Record<keyof TeamMemberFormValues, string>>;

export type TeamMemberFormResult =
  | { ok: true; data: TeamMemberFormValues }
  | { ok: false; errors: TeamMemberFormErrors; values: TeamMemberFormValues };

export function validateTeamMemberForm(form: FormData): TeamMemberFormResult {
  const name = clean(form.get("name"), TEAM_MEMBER_LIMITS.name);
  const rawSlug = clean(form.get("slug"), TEAM_MEMBER_LIMITS.slug).toLowerCase();
  const slug = rawSlug || slugifyTeamMember(name);
  const role = clean(form.get("role"), TEAM_MEMBER_LIMITS.role);
  const description = clean(form.get("description"), TEAM_MEMBER_LIMITS.description, true);
  const bio = clean(form.get("bio"), TEAM_MEMBER_LIMITS.bio, true);
  const sortOrderRaw = clean(form.get("sortOrder"), 6);
  const sortOrder = Number(sortOrderRaw === "" ? 0 : sortOrderRaw);

  const values: TeamMemberFormValues = {
    name,
    slug,
    role,
    description,
    bio,
    sortOrder: Number.isFinite(sortOrder) ? Math.min(Math.max(Math.trunc(sortOrder), 0), 9999) : 0,
    published: form.get("published") === "on",
  };

  const errors: TeamMemberFormErrors = {};
  if (name.length < 2) errors.name = "Enter a name of at least 2 characters.";
  if (!SLUG_RE.test(slug)) errors.slug = "Use lowercase letters, numbers and single hyphens only.";
  if (role.length < 2) errors.role = "Enter a role or title.";
  if (description.length < 20) errors.description = "Enter a short profile of at least 20 characters.";
  if (bio.length < 40) errors.bio = "Enter a detailed biography of at least 40 characters.";

  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}
