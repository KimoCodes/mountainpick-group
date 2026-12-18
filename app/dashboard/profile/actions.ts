"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { getSession, requireUser } from "@/lib/admin-auth";
import { rateLimit } from "@/lib/rate-limit";
import { validateProfileForm, type ProfileFormErrors, type ProfileFormValues } from "@/lib/profile-validation";
import { upsertProfile } from "@/lib/profiles";
import { updateEmailPreferences } from "@/lib/email-preferences";

export type ProfileState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: ProfileFormErrors;
  values?: ProfileFormValues;
};

export type DeleteAccountState = {
  status: "idle" | "error";
  message?: string;
};

export type EmailPreferencesState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export async function saveEmailPreferences(
  _previous: EmailPreferencesState,
  form: FormData,
): Promise<EmailPreferencesState> {
  const session = await requireUser();
  const generalUpdatesOptedOut = form.get("generalUpdates") !== "on";
  const newsletterOptedOut = form.get("newsletter") !== "on";
  try {
    await updateEmailPreferences(session.user.id, {
      generalUpdatesOptedOut,
      newsletterOptedOut,
    });
  } catch (error) {
    console.error("profile: email preferences failed", error);
    return { status: "error", message: "Your email preferences could not be saved." };
  }
  revalidatePath("/dashboard/profile");
  return { status: "success", message: "Email preferences saved." };
}

/** Saves the signed-in developer's public marketplace profile. */
export async function saveProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const session = await getSession();
  if (!session) return { status: "error", message: "Sign in to edit your profile." };
  if (session.user.role !== "developer") {
    return { status: "error", message: "Profiles are part of the developer marketplace — developer accounts only." };
  }

  const limit = rateLimit(`profile:${session.user.id}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many saves. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const result = validateProfileForm(form);
  if (!result.ok) {
    return { status: "error", message: "Please correct the highlighted fields.", errors: result.errors, values: result.values };
  }

  try {
    await upsertProfile(session.user.id, result.data);
  } catch {
    return { status: "error", message: "Your profile could not be saved. Please try again shortly." };
  }

  revalidatePath("/developers");
  revalidatePath(`/developers/${session.user.id}`);
  revalidatePath("/dashboard/profile");
  return { status: "success", message: "Your profile is saved and live on the developer directory." };
}

/** Deletes the signed-in account using Better Auth's server-side deletion endpoint. */
export async function deleteAccount(
  _prev: DeleteAccountState,
  form: FormData,
): Promise<DeleteAccountState> {
  const session = await requireUser();
  const password = String(form.get("password") ?? "");
  const confirmed = form.get("confirm") === "true" || form.get("confirm") === "on";
  if (!confirmed || password.length < 8) {
    return {
      status: "error",
      message: "Enter your password and confirm account deletion.",
    };
  }

  const limit = rateLimit(`delete-account:${session.user.id}`, 3, 60 * 60 * 1000);
  if (!limit.ok) {
    return { status: "error", message: "Too many deletion attempts. Please try again later." };
  }

  try {
    await auth.api.deleteUser({
      body: { password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return { status: "error", message: "Your password could not be verified. Account not deleted." };
    }
    console.error("profile: account deletion failed");
    return { status: "error", message: "Your account could not be deleted. Please try again." };
  }

  redirect("/login");
}
