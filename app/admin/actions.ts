"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { homeForRole } from "@/lib/roles";
import { APIError } from "better-auth/api";

export type LoginState = {
  status: "idle" | "error";
  message?: string;
};

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  return withAdminActionLog("login", async () => {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) {
    return { status: "error", message: "Enter your email and password." };
  }
  let role: unknown;
  try {
    // nextCookies() (last plugin in lib/auth.ts) copies the session cookie
    // into Next's cookies() when the API sets one.
    const result = await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
    role = result?.user?.role;
  } catch (error) {
    if (error instanceof APIError) {
      if (error.status === "TOO_MANY_REQUESTS") {
        return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
      }
      return { status: "error", message: "Incorrect email or password." };
    }
    return { status: "error", message: "Sign in failed. Please try again." };
  }
  // Staff continue to /admin; a non-staff account signing in here lands on its dashboard.
  redirect(homeForRole(role));

  });
}

export async function logout(): Promise<void> {
  return withAdminActionLog("logout", async () => {
  await auth.api.signOut({ headers: await headers() });
  redirect("/admin/login");

  });
}
