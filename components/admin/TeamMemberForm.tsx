"use client";

import { useActionState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import type { AdminTeamMemberState } from "@/app/admin/(panel)/team/actions";
import {
  slugifyTeamMember,
  type TeamMemberFormErrors,
} from "@/lib/team-member-validation";

export type TeamMemberFormInitial = {
  id: string;
  name: string;
  slug: string;
  role: string;
  description: string;
  bio: string;
  photoUrl: string | null;
  sortOrder: number;
  published: boolean;
};

type Props = {
  action: (prev: AdminTeamMemberState, form: FormData) => Promise<AdminTeamMemberState>;
  initial?: TeamMemberFormInitial;
  submitLabel: string;
};

const inputBase =
  "mt-1.5 block w-full border bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

export function TeamMemberForm({ action, initial, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" as const });
  const slugRef = useRef<HTMLInputElement>(null);
  const slugTouched = useRef(Boolean(initial));
  const errors: TeamMemberFormErrors = state.errors ?? {};
  const values = state.values ?? {};
  const errorList = Object.entries(errors) as [keyof TeamMemberFormErrors, string][];

  const val = <K extends keyof TeamMemberFormInitial>(
    key: K,
    fallback: TeamMemberFormInitial[K],
  ): TeamMemberFormInitial[K] => {
    const fromState = values[key as keyof typeof values];
    if (fromState !== undefined && fromState !== null && fromState !== "") {
      return fromState as TeamMemberFormInitial[K];
    }
    if (initial && initial[key] !== undefined && initial[key] !== null && initial[key] !== "") {
      return initial[key];
    }
    return fallback;
  };

  const inputCls = (name: keyof TeamMemberFormErrors) =>
    `${inputBase} ${errors[name] ? "border-red-700" : "border-navy/30"}`;
  const err = (name: keyof TeamMemberFormErrors) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-red-900">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form action={formAction} noValidate className="space-y-8">
      {state.status === "error" && state.message ? (
        <div role="alert" tabIndex={-1} className="border-l-4 border-red-700 bg-white px-5 py-4">
          <p className="font-medium text-red-900">{state.message}</p>
          {errorList.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-900">
              {errorList.map(([name, message]) => (
                <li key={name}>
                  <a href={`#${name}`} className="underline underline-offset-4">
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-medium">Name *</label>
          <input
            id="name"
            name="name"
            required
            maxLength={100}
            className={inputCls("name")}
            defaultValue={val("name", "")}
            onChange={(event) => {
              if (!slugTouched.current && slugRef.current) {
                slugRef.current.value = slugifyTeamMember(event.target.value);
              }
            }}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor="slug" className="text-sm font-medium">Address</label>
          <input
            id="slug"
            name="slug"
            maxLength={80}
            placeholder="auto-generated from the name"
            className={inputCls("slug")}
            defaultValue={val("slug", "")}
            ref={slugRef}
            onChange={() => {
              slugTouched.current = true;
            }}
          />
          {err("slug")}
        </div>
        <div>
          <label htmlFor="role" className="text-sm font-medium">Role / title *</label>
          <input
            id="role"
            name="role"
            required
            maxLength={100}
            placeholder="e.g. Product & Engineering"
            className={inputCls("role")}
            defaultValue={val("role", "")}
          />
          {err("role")}
        </div>
        <div>
          <label htmlFor="sortOrder" className="text-sm font-medium">Sort order</label>
          <input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            max={9999}
            className={inputCls("sortOrder")}
            defaultValue={val("sortOrder", 0)}
          />
          <p className="mt-1.5 text-xs text-navy/70">Lower numbers appear first.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="description" className="text-sm font-medium">
            Short profile *
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            required
            maxLength={500}
            className={inputCls("description")}
            defaultValue={val("description", "")}
          />
          {err("description")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="bio" className="text-sm font-medium">
            Detailed biography *
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={8}
            required
            maxLength={10_000}
            className={inputCls("bio")}
            defaultValue={val("bio", "")}
          />
          {err("bio")}
        </div>
      </div>

      <fieldset className="border border-navy/10 bg-white p-5">
        <legend className="px-2 text-sm font-semibold">Profile photo</legend>
        <div className="flex flex-wrap items-start gap-6">
          {initial?.photoUrl ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-navy/70">Current photo</p>
              <Image
                src={initial.photoUrl}
                alt=""
                width={96}
                height={96}
                className="mt-2 h-24 w-24 rounded-full object-cover"
              />
              <label className="mt-2 flex cursor-pointer items-center gap-1.5 text-xs text-navy/70">
                <input type="checkbox" name="removePhoto" className="h-3.5 w-3.5" />
                Remove current photo
              </label>
            </div>
          ) : null}
          <div className="min-w-52 flex-1">
            <label htmlFor="photo" className="text-sm font-medium">
              {initial?.photoUrl ? "Replace photo" : "Upload photo"}
            </label>
            <input
              id="photo"
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              className="mt-1.5 block w-full text-sm text-navy/70 file:mr-3 file:border file:border-navy/20 file:bg-ivory file:px-3 file:py-2 file:text-sm file:font-medium file:text-navy"
            />
            <p className="mt-1.5 text-xs text-navy/70">
              JPEG, PNG, WebP, AVIF or GIF, max 5 MB. A square portrait works best.
            </p>
          </div>
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-navy/85">
        <input
          type="checkbox"
          name="published"
          defaultChecked={val("published", false)}
          className="h-4 w-4"
        />
        Published (visible on the Team page)
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center bg-navy px-8 text-sm font-medium text-ivory hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href="/admin/team" className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
