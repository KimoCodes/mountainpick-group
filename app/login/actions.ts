"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { homeForRole } from "@/lib/roles";
import { rateLimit } from "@/lib/rate-limit";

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

  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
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
  } catch {
    return { status: "error", message: "Incorrect email or password." };
  }

  // Staff land in the admin panel; everyone else in their dashboard.
  redirect(homeForRole(role));
}

export async function logout(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}
