"use client";

import { useActionState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import type { AdminPartnerState } from "@/app/admin/(panel)/partners/actions";
import { slugify, type PartnerFormErrors } from "@/lib/partner-validation";

export type PartnerFormInitial = {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  category: string;
  collaborationType: string | null;
  description: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
  logoUrl: string | null;
  projectIds: string[];
};

type Props = {
  action: (prev: AdminPartnerState, form: FormData) => Promise<AdminPartnerState>;
  initial?: PartnerFormInitial;
  categorySuggestions: string[];
  projectOptions: { id: string; title: string }[];
  submitLabel: string;
};

const inputBase = "mt-1.5 block w-full border bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

export function PartnerForm({ action, initial, categorySuggestions, projectOptions, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" as const });
  const slugRef = useRef<HTMLInputElement>(null);
  const slugTouched = useRef(Boolean(initial));

  const errors: PartnerFormErrors = state.errors ?? {};
  const values = state.values ?? {};
  const errorList = Object.entries(errors) as [keyof PartnerFormErrors, string][];

  const val = <K extends keyof PartnerFormInitial>(key: K, fallback: PartnerFormInitial[K]): PartnerFormInitial[K] => {
    const fromState = values[key as keyof typeof values];
    if (fromState !== undefined && fromState !== null && fromState !== "") return fromState as PartnerFormInitial[K];
    if (initial && initial[key] !== undefined && initial[key] !== null && initial[key] !== "") return initial[key];
    return fallback;
  };

  const inputCls = (name: keyof PartnerFormErrors) =>
    `${inputBase} ${errors[name] ? "border-red-700" : "border-navy/30"}`;

  const err = (name: keyof PartnerFormErrors) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-red-900">
        {errors[name]}
      </p>
    ) : null;

  const fieldAria = (name: keyof PartnerFormErrors) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form action={formAction} noValidate className="space-y-8">
      {state.status === "error" && state.message ? (
        <div
          ref={(el) => {
            if (el && errorList.length > 0) el.focus();
          }}
          tabIndex={-1}
          role="alert"
          className="border-l-4 border-red-700 bg-white px-5 py-4 outline-none"
        >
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
          <label htmlFor="name" className="text-sm font-medium">
            Partner name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={100}
            className={inputCls("name")}
            defaultValue={val("name", "")}
            {...fieldAria("name")}
            onChange={(e) => {
              if (!slugTouched.current && slugRef.current) slugRef.current.value = slugify(e.target.value);
            }}
          />
          {err("name")}
        </div>

        <div>
          <label htmlFor="slug" className="text-sm font-medium">
            Address
          </label>
          <input
            id="slug"
            name="slug"
            type="text"
            maxLength={80}
            placeholder="auto-generated from the name"
            className={inputCls("slug")}
            defaultValue={val("slug", "")}
            ref={slugRef}
            {...fieldAria("slug")}
            onChange={() => {
              slugTouched.current = true;
            }}
          />
          {err("slug")}
        </div>

        <div>
          <label htmlFor="website" className="text-sm font-medium">
            Website <span className="font-normal text-navy/70">(optional)</span>
          </label>
          <input
            id="website"
            name="website"
            type="url"
            maxLength={300}
            placeholder="https://example.com"
            className={inputCls("website")}
            defaultValue={val("website", "") ?? ""}
            {...fieldAria("website")}
          />
          {err("website")}
        </div>

        <div>
          <label htmlFor="sortOrder" className="text-sm font-medium">
            Sort order
          </label>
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

        <div>
          <label htmlFor="category" className="text-sm font-medium">
            Partnership category *
          </label>
          <input
            id="category"
            name="category"
            type="text"
            required
            maxLength={60}
            list="partner-category-suggestions"
            className={inputCls("category")}
            defaultValue={val("category", "")}
            {...fieldAria("category")}
          />
          <datalist id="partner-category-suggestions">
            {categorySuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {err("category")}
        </div>

        <div>
          <label htmlFor="collaborationType" className="text-sm font-medium">
            Collaboration type <span className="font-normal text-navy/70">(optional)</span>
          </label>
          <input
            id="collaborationType"
            name="collaborationType"
            type="text"
            maxLength={80}
            placeholder="e.g. Joint venture, Distribution, Research"
            className={inputCls("collaborationType")}
            defaultValue={val("collaborationType", "") ?? ""}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="text-sm font-medium">
            Profile description * <span className="font-normal text-navy/70">(who they are and what they do)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={6}
            required
            maxLength={10000}
            className={inputCls("description")}
            defaultValue={val("description", "")}
            {...fieldAria("description")}
          />
          {err("description")}
        </div>
      </div>

      {/* Logo */}
      <fieldset className="border border-navy/10 bg-white p-5">
        <legend className="px-2 text-sm font-semibold">Logo</legend>
        <div className="flex flex-wrap items-start gap-6">
          {initial?.logoUrl ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-navy/70">Current logo</p>
              <div className="mt-2 border border-navy/10 bg-ivory p-2">
                <Image src={initial.logoUrl} alt="" width={96} height={64} className="h-16 w-24 object-contain" />
              </div>
              <label className="mt-2 flex cursor-pointer items-center gap-1.5 text-xs text-navy/70">
                <input type="checkbox" name="removeLogo" className="h-3.5 w-3.5" />
                Remove current logo
              </label>
            </div>
          ) : null}
          <div className="min-w-52 flex-1">
            <label htmlFor="logo" className="text-sm font-medium">
              {initial?.logoUrl ? "Replace logo" : "Upload logo"}
            </label>
            <input
              id="logo"
              name="logo"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              className="mt-1.5 block w-full text-sm text-navy/70 file:mr-3 file:border file:border-navy/20 file:bg-ivory file:px-3 file:py-2 file:text-sm file:font-medium file:text-navy hover:file:bg-navy/5"
            />
            <p className="mt-1.5 text-xs text-navy/70">JPEG, PNG, WebP, AVIF or GIF, max 5 MB. Shown at the top of the partner profile.</p>
          </div>
        </div>
      </fieldset>

      {/* Joint projects */}
      <fieldset className="border border-navy/10 bg-white p-5">
        <legend className="px-2 text-sm font-semibold">Joint projects</legend>
        <label htmlFor="projectIds" className="text-sm font-medium">
          Projects linked to this partner
        </label>
        <select
          id="projectIds"
          name="projectIds"
          multiple
          size={8}
          defaultValue={initial?.projectIds ?? []}
          className={`${inputBase} mt-1.5 h-auto py-2`}
        >
          {projectOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-navy/70">
          Hold Cmd/Ctrl to select several. Linked projects appear on the public partner profile. {projectOptions.length === 0 ? "Create a project first to link one." : ""}
        </p>
      </fieldset>

      {/* Flags */}
      <fieldset className="border border-navy/10 bg-white p-5">
        <legend className="px-2 text-sm font-semibold">Visibility</legend>
        <div className="flex flex-wrap gap-6">
          {(
            [
              ["published", "Published (visible to visitors)"],
              ["featured", "Featured (highlighted on the partners page)"],
            ] as const
          ).map(([name, label]) => (
            <label key={name} className="flex cursor-pointer items-center gap-2 text-sm text-navy/85">
              <input
                type="checkbox"
                name={name}
                defaultChecked={val(name, false)}
                className="h-4 w-4 border-navy/30"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center bg-navy px-8 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href="/admin/partners" className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
