"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { APIError } from "better-auth/api";

export type LoginState = {
  status: "idle" | "error";
  message?: string;
};

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) {
    return { status: "error", message: "Enter your email and password." };
  }
  try {
    // nextCookies() (last plugin in lib/auth.ts) copies the session cookie
    // into Next's cookies() when the API sets one.
    await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      if (error.status === "TOO_MANY_REQUESTS") {
        return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
      }
      return { status: "error", message: "Incorrect email or password." };
    }
    return { status: "error", message: "Sign in failed. Please try again." };
  }
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}
