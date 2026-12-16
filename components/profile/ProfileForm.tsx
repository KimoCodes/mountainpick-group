"use client";

import { useActionState } from "react";
import { saveProfile, type ProfileState } from "@/app/dashboard/profile/actions";
import type { ProfileFormValues } from "@/lib/profile-validation";

const initial: ProfileState = { status: "idle" };

const inputCls =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-sm font-medium text-navy";

type Props = { values: ProfileFormValues | null };

/** Editable public developer profile (dashboard). */
export function ProfileForm({ values }: Props) {
  const [state, action, pending] = useActionState(saveProfile, initial);
  const errors = state.errors ?? {};
  const v = state.values ?? values ?? null;

  const field = (name: keyof ProfileFormValues, label: string, node: React.ReactNode, error?: string) => (
    <div>
      <label htmlFor={name} className={labelCls}>
        {label}
      </label>
      {node}
      {error ? <p className="mt-1.5 text-sm font-medium text-red-800">{error}</p> : null}
    </div>
  );

  return (
    <form action={action} className="space-y-5 border border-navy/10 bg-white p-6">
      {state.status === "error" && state.message ? (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p role="status" className="border-l-4 border-forest bg-green-50 px-4 py-3 text-sm font-medium text-green-900">
          {state.message}
        </p>
      ) : null}

      {field(
        "headline",
        "Headline *",
        <input
          id="headline"
          name="headline"
          type="text"
          required
          maxLength={80}
          defaultValue={v?.headline ?? ""}
          className={inputCls}
          placeholder="Full-stack developer in Kigali"
        />,
        errors.headline,
      )}

      {field(
        "bio",
        "About you *",
        <textarea
          id="bio"
          name="bio"
          rows={6}
          required
          maxLength={2000}
          defaultValue={v?.bio ?? ""}
          className={inputCls}
          placeholder="What you build, who you work with, and how you like to work…"
        />,
        errors.bio,
      )}

      {field(
        "skills",
        "Skills",
        <>
          <input
            id="skills"
            name="skills"
            type="text"
            maxLength={1000}
            defaultValue={v?.skills.join(", ") ?? ""}
            className={inputCls}
            placeholder="React, TypeScript, PostgreSQL"
          />
          <p className="mt-1.5 text-xs text-navy/70">Comma-separated, up to 12 skills. Shown as filter chips on the directory.</p>
        </>,
        errors.skills,
      )}

      {field(
        "location",
        "Location",
        <input
          id="location"
          name="location"
          type="text"
          maxLength={120}
          defaultValue={v?.location ?? ""}
          className={inputCls}
          placeholder="Kigali, Rwanda"
        />,
        errors.location,
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {field(
          "website",
          "Website",
          <input
            id="website"
            name="website"
            type="url"
            maxLength={300}
            defaultValue={v?.website ?? ""}
            className={inputCls}
            placeholder="https://…"
          />,
          errors.website,
        )}
        {field(
          "github",
          "GitHub",
          <input
            id="github"
            name="github"
            type="url"
            maxLength={300}
            defaultValue={v?.github ?? ""}
            className={inputCls}
            placeholder="https://github.com/…"
          />,
          errors.github,
        )}
        {field(
          "linkedin",
          "LinkedIn",
          <input
            id="linkedin"
            name="linkedin"
            type="url"
            maxLength={300}
            defaultValue={v?.linkedin ?? ""}
            className={inputCls}
            placeholder="https://linkedin.com/in/…"
          />,
          errors.linkedin,
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
