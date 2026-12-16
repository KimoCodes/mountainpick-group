"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/admin-auth";
import { rateLimit } from "@/lib/rate-limit";
import { validateProfileForm, type ProfileFormErrors, type ProfileFormValues } from "@/lib/profile-validation";
import { upsertProfile } from "@/lib/profiles";

export type ProfileState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: ProfileFormErrors;
  values?: ProfileFormValues;
};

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
