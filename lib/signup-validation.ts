/**
 * Pure validation for the public sign-up form. No DB / Next imports — unit-tested in
 * tests/signup-validation.test.ts. Mirrors lib/contact-validation.ts conventions.
 */
import { isSelfSignupRole, SELF_SIGNUP_ROLES, type SelfSignupRole } from "@/lib/roles";

export const SIGNUP_MIN_PASSWORD = 8;

export type SignupFormValues = {
  name: string;
  email: string;
  password: string;
  role: SelfSignupRole;
};

export type SignupFormErrors = Partial<Record<keyof SignupFormValues, string>>;

export type SignupResult =
  | { ok: true; values: SignupFormValues }
  | { ok: false; errors: SignupFormErrors };

function readString(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** Validates the sign-up form. Returns typed values or field errors. */
export function validateSignup(form: FormData): SignupResult {
  const errors: SignupFormErrors = {};

  const name = readString(form, "name");
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";

  const email = readString(form, "email").toLowerCase();
  if (!email) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";

  const password = readString(form, "password");
  if (!password) errors.password = "Choose a password.";
  else if (password.length < SIGNUP_MIN_PASSWORD) {
    errors.password = `Password must be at least ${SIGNUP_MIN_PASSWORD} characters.`;
  }

  const rawRole = readString(form, "role");
  if (!rawRole) errors.role = "Choose the account type that fits you.";
  else if (!isSelfSignupRole(rawRole)) {
    // Never echo the submitted value back — it may contain junk.
    errors.role = `Choose one of: ${SELF_SIGNUP_ROLES.join(", ")}.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    values: { name, email, password, role: rawRole as SelfSignupRole },
  };
}
