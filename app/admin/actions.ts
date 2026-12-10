"use server";

import { redirect } from "next/navigation";
import { createAdminSession, deleteAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export type LoginState = {
  status: "idle" | "error";
  message?: string;
};

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const password = String(form.get("password") ?? "");
  if (!password || !(await verifyAdminPassword(password))) {
    return { status: "error", message: "Incorrect password." };
  }
  await createAdminSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await deleteAdminSession();
  redirect("/admin/login");
}
