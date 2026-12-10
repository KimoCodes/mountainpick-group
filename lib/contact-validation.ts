import { enquiryCategories } from "@/lib/content";

export type FieldName = "name" | "organisation" | "email" | "category" | "subject" | "message" | "consent";

export type ContactState = {
  status: "idle" | "error" | "unavailable";
  message?: string;
  errors?: Partial<Record<FieldName, string>>;
  values?: Partial<Record<FieldName, string>>;
};

export type CleanEnquiry = {
  name: string;
  organisation: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  /** Optional project reference (slug) when the enquiry came from a project page. */
  project: string;
};

const LIMITS = { name: 100, organisation: 120, email: 254, subject: 150, message: 5000 } as const;

// Strips control characters (including CR/LF unless multiline), normalises, trims and caps length.
export function clean(value: FormDataEntryValue | null, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  let v = value.normalize("NFC").replace(/\r\n?/g, "\n");
  v = multiline
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s{2,}/g, " ");
  return v.trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateEnquiry(
  form: FormData,
): { ok: true; data: CleanEnquiry } | { ok: false; errors: Partial<Record<FieldName, string>>; values: Partial<Record<FieldName, string>> } {
  const projectRaw = clean(form.get("project"), 100).toLowerCase();
  const data: CleanEnquiry = {
    name: clean(form.get("name"), LIMITS.name),
    organisation: clean(form.get("organisation"), LIMITS.organisation),
    email: clean(form.get("email"), LIMITS.email).toLowerCase(),
    category: clean(form.get("category"), 60),
    subject: clean(form.get("subject"), LIMITS.subject),
    message: clean(form.get("message"), LIMITS.message, true),
    // Not a user-visible field: silently drop anything that is not a plausible slug.
    project: SLUG_RE.test(projectRaw) ? projectRaw : "",
  };
  const errors: Partial<Record<FieldName, string>> = {};

  if (data.name.length < 2) errors.name = "Enter your full name.";
  if (!data.email) errors.email = "Enter your business email address.";
  else if (!EMAIL_RE.test(data.email)) errors.email = "Enter a valid email address, for example name@company.com.";
  if (!(enquiryCategories as readonly string[]).includes(data.category)) errors.category = "Select an enquiry category.";
  if (data.subject.length < 3) errors.subject = "Enter a subject of at least 3 characters.";
  if (data.message.length < 10) errors.message = "Enter a message of at least 10 characters.";
  if (form.get("consent") !== "on") errors.consent = "Confirm that you have read the Privacy Policy.";

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values: { ...data } };
  }
  return { ok: true, data };
}
