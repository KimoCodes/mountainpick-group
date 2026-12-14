"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { APIError } from "better-auth/api";
import { rateLimit } from "@/lib/rate-limit";
import { validateSignup } from "@/lib/signup-validation";

export type SignupState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

function valuesOf(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of ["name", "email", "role"]) {
    const v = form.get(key);
    out[key] = typeof v === "string" ? v.trim() : "";
  }
  return out;
}

export async function signup(_prev: SignupState, form: FormData): Promise<SignupState> {
  // Honeypot — hidden field real users never fill.
  if (String(form.get("website") ?? "")) return { status: "idle" };

  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = rateLimit(`signup:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many attempts. Please wait about ${mins} minute${mins === 1 ? "" : "s"} and try again.` };
  }

  const result = validateSignup(form);
  if (!result.ok) {
    return { status: "error", fieldErrors: result.errors, values: valuesOf(form) };
  }

  try {
    // nextCookies() (last plugin in lib/auth.ts) copies the session cookie
    // into Next's cookies() when Better Auth sets one (autoSignIn: true).
    await auth.api.signUpEmail({
      body: {
        name: result.values.name,
        email: result.values.email,
        password: result.values.password,
        role: result.values.role,
      },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      if (error.status === "TOO_MANY_REQUESTS") {
        return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
      }
      if (/already exists/i.test(String(error.message ?? ""))) {
        return { status: "error", message: "An account with this email already exists. Try signing in instead.", values: valuesOf(form) };
      }
    }
    return { status: "error", message: "Registration failed. Please try again.", values: valuesOf(form) };
  }

  // Email verification is sent best-effort and never blocks sign-in.
  redirect("/dashboard");
}
