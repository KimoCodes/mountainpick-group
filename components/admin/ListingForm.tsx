"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { AdminListingState } from "@/app/admin/(panel)/listings/actions";
import {
  CURRENCIES,
  LISTING_CATEGORIES,
  LISTING_CONDITIONS,
  LISTING_CONDITION_LABELS,
  LISTING_KINDS,
  LISTING_KIND_LABELS,
  LISTING_POLICY_NOTICE,
  LISTING_STATUSES,
  LISTING_STATUS_LABELS,
  slugify,
  type ListingFormErrors,
  type ListingStatus,
  type ListingKind,
  type ListingCondition,
  type Currency,
} from "@/lib/listing-validation";

type ExistingImage = { id: string; url: string };

export type ListingFormInitial = {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: ListingStatus;
  condition: ListingCondition;
  kind: ListingKind;
  demoUrl: string | null;
  licenseTerms: string | null;
  version: string | null;
  price: string;
  currency: Currency;
  quantity: string | null;
  location: string | null;
  summary: string;
  description: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
  archived: boolean;
  images: ExistingImage[];
};

type Props = {
  action: (prev: AdminListingState, form: FormData) => Promise<AdminListingState>;
  initial?: ListingFormInitial;
  submitLabel: string;
};

const inputBase = "mt-1.5 block w-full border bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

export function ListingForm({ action, initial, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" as const });
  const slugRef = useRef<HTMLInputElement>(null);
  const slugTouched = useRef(Boolean(initial));
  const [kind, setKind] = useState<ListingKind>(initial?.kind ?? "CLASSIFIED");

  const errors: ListingFormErrors = state.errors ?? {};
  const values = state.values ?? {};
  const errorList = Object.entries(errors) as [keyof ListingFormErrors, string][];

  const val = <K extends keyof ListingFormInitial>(key: K, fallback: ListingFormInitial[K]): ListingFormInitial[K] => {
    const fromState = values[key as keyof typeof values];
    if (fromState !== undefined && fromState !== null && fromState !== "") return fromState as ListingFormInitial[K];
    if (initial && initial[key] !== undefined && initial[key] !== null && initial[key] !== "") return initial[key];
    return fallback;
  };

  const inputCls = (name: keyof ListingFormErrors) =>
    `${inputBase} ${errors[name] ? "border-red-700" : "border-navy/30"}`;

  const err = (name: keyof ListingFormErrors) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-red-800">
        {errors[name]}
      </p>
    ) : null;

  const fieldAria = (name: keyof ListingFormErrors) => ({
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

      <p role="note" className="border-l-2 border-gold bg-ivory-200 px-5 py-4 text-sm leading-relaxed">
        {LISTING_POLICY_NOTICE}
      </p>

      {/* Core fields */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="text-sm font-medium">
            Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            maxLength={120}
            className={inputCls("title")}
            defaultValue={val("title", "")}
            onChange={(e) => {
              if (!slugTouched.current && slugRef.current) slugRef.current.value = slugify(e.target.value);
            }}
            {...fieldAria("title")}
          />
          {err("title")}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="slug" className="text-sm font-medium">
            Listing address (URL) *
          </label>
          <div className="flex items-center">
            <span className="inline-flex items-center border border-r-0 border-navy/30 bg-ivory-200 px-3 py-2.5 text-sm text-navy/70">
              /buy-sell/
            </span>
            <input
              id="slug"
              ref={slugRef}
              name="slug"
              type="text"
              maxLength={80}
              placeholder="regional-logistics-business"
              className={`${inputCls("slug")} rounded-none`}
              defaultValue={val("slug", "")}
              onChange={() => {
                slugTouched.current = true;
              }}
              {...fieldAria("slug")}
            />
          </div>
          {err("slug")}
          <p className="mt-1.5 text-xs text-navy/70">Leave empty to generate one from the title.</p>
        </div>

        <div>
          <label htmlFor="category" className="text-sm font-medium">
            Category *
          </label>
          <select
            id="category"
            name="category"
            required
            className={inputCls("category")}
            defaultValue={val("category", "")}
            {...fieldAria("category")}
          >
            <option value="">Choose a category</option>
            {LISTING_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {err("category")}
        </div>

        <div>
          <label htmlFor="kind" className="text-sm font-medium">
            Type *
          </label>
          <select
            id="kind"
            name="kind"
            required
            className={inputCls("kind")}
            value={kind}
            onChange={(e) => setKind(e.target.value as ListingKind)}
            {...fieldAria("kind")}
          >
            {LISTING_KINDS.map((k) => (
              <option key={k} value={k}>
                {k === "PRODUCT" ? "Product (digital, with licensing)" : "Classified (item, business or project)"}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-navy/70">
            {`${LISTING_KIND_LABELS.CLASSIFIED}`}: offers with a condition.{" "}
            {`${LISTING_KIND_LABELS.PRODUCT}`}: downloadable software with demos, screenshots and license terms.
          </p>
        </div>

        {kind === "CLASSIFIED" ? (
          <div>
            <label htmlFor="condition" className="text-sm font-medium">
              Condition *
            </label>
            <select
              id="condition"
              name="condition"
              required
              className={inputCls("condition")}
              defaultValue={val("condition", "USED")}
              {...fieldAria("condition")}
            >
              {LISTING_CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {LISTING_CONDITION_LABELS[c]}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {kind === "PRODUCT" ? (
          <fieldset className="border border-navy/10 bg-white p-5 sm:col-span-2">
            <legend className="px-2 text-sm font-semibold">Product details</legend>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="version" className="text-sm font-medium">
                  Version <span className="font-normal text-navy/70">(optional)</span>
                </label>
                <input
                  id="version"
                  name="version"
                  type="text"
                  maxLength={40}
                  placeholder="1.4.2"
                  className={inputCls("version")}
                  defaultValue={val("version", "") ?? ""}
                  {...fieldAria("version")}
                />
                {err("version")}
              </div>
              <div>
                <label htmlFor="demoUrl" className="text-sm font-medium">
                  Demo link <span className="font-normal text-navy/70">(optional)</span>
                </label>
                <input
                  id="demoUrl"
                  name="demoUrl"
                  type="url"
                  maxLength={300}
                  placeholder="https://demo.example.com"
                  className={inputCls("demoUrl")}
                  defaultValue={val("demoUrl", "") ?? ""}
                  {...fieldAria("demoUrl")}
                />
                {err("demoUrl")}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="licenseTerms" className="text-sm font-medium">
                  License terms <span className="font-normal text-navy/70">(shown to buyers at checkout)</span>
                </label>
                <textarea
                  id="licenseTerms"
                  name="licenseTerms"
                  rows={4}
                  maxLength={10000}
                  placeholder="Single organisation, perpetual use, no redistribution…"
                  className={inputCls("licenseTerms")}
                  defaultValue={val("licenseTerms", "") ?? ""}
                  {...fieldAria("licenseTerms")}
                />
                {err("licenseTerms")}
                <p className="mt-1.5 text-xs text-navy/70">
                  Buyers must accept these terms before ordering. Pricing tiers can be added on the listing’s edit page after saving.
                </p>
              </div>
            </div>
          </fieldset>
        ) : null}

        <div>
          <label htmlFor="price" className="text-sm font-medium">
            Price <span className="font-normal text-navy/70">(empty = on request)</span>
          </label>
          <input
            id="price"
            name="price"
            type="text"
            inputMode="decimal"
            maxLength={18}
            placeholder="1500.00"
            className={inputCls("price")}
            defaultValue={val("price", "")}
            {...fieldAria("price")}
          />
          {err("price")}
        </div>

        <div>
          <label htmlFor="currency" className="text-sm font-medium">
            Currency *
          </label>
          <select
            id="currency"
            name="currency"
            required
            className={inputCls("currency")}
            defaultValue={val("currency", "USD")}
            {...fieldAria("currency")}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {err("currency")}
        </div>

        <div>
          <label htmlFor="quantity" className="text-sm font-medium">
            Size or scale <span className="font-normal text-navy/70">(optional)</span>
          </label>
          <input
            id="quantity"
            name="quantity"
            type="text"
            maxLength={80}
            placeholder="10 employees, 500 software users"
            className={inputCls("quantity")}
            defaultValue={val("quantity", "") ?? ""}
            {...fieldAria("quantity")}
          />
        </div>

        <div>
          <label htmlFor="location" className="text-sm font-medium">
            Location <span className="font-normal text-navy/70">(optional)</span>
          </label>
          <input
            id="location"
            name="location"
            type="text"
            maxLength={120}
            className={inputCls("location")}
            defaultValue={val("location", "") ?? ""}
          />
        </div>

        <div>
          <label htmlFor="status" className="text-sm font-medium">
            Status *
          </label>
          <select
            id="status"
            name="status"
            required
            className={inputCls("status")}
            defaultValue={val("status", "ACTIVE")}
            {...fieldAria("status")}
          >
            {LISTING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {LISTING_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          {err("status")}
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

        <div className="sm:col-span-2">
          <label htmlFor="summary" className="text-sm font-medium">
            Short summary * <span className="font-normal text-navy/70">(shown on cards and in search results)</span>
          </label>
          <textarea
            id="summary"
            name="summary"
            rows={2}
            required
            maxLength={300}
            className={inputCls("summary")}
            defaultValue={val("summary", "")}
            {...fieldAria("summary")}
          />
          {err("summary")}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="text-sm font-medium">
            Description * <span className="font-normal text-navy/70">(blank line between paragraphs)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={10}
            required
            maxLength={20000}
            className={inputCls("description")}
            defaultValue={val("description", "")}
            {...fieldAria("description")}
          />
          {err("description")}
        </div>
      </div>

      {/* Flags */}
      <fieldset className="border border-navy/10 bg-white p-5">
        <legend className="px-2 text-sm font-semibold">Visibility</legend>
        <div className="flex flex-wrap gap-6">
          {(
            [
              ["published", "Published (visible to visitors)"],
              ["featured", "Featured (highlighted in the marketplace)"],
              ["archived", "Archived (hidden from the public site)"],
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

      {/* Media */}
      <fieldset className="border border-navy/10 bg-white p-5">
        <legend className="px-2 text-sm font-semibold">Images</legend>
        <div className="space-y-5">
          {initial && initial.images.length > 0 ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-navy/70">Current images</p>
              <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {initial.images.map((img) => (
                  <li key={img.id} className="flex items-start gap-3 border border-navy/10 bg-ivory p-3">
                    <Image src={img.url} alt="" width={64} height={48} unoptimized className="h-12 w-16 shrink-0 object-cover" />
                    <label className="flex-1 text-xs text-navy/70">
                      <input type="checkbox" name={`removeImage_${img.id}`} className="mr-1.5 h-3.5 w-3.5 align-middle" />
                      Remove
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="cover" className="text-sm font-medium">
                Cover image
              </label>
              <input
                id="cover"
                name="cover"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                className="mt-1.5 block w-full text-sm text-navy/70 file:mr-3 file:border file:border-navy/20 file:bg-ivory file:px-3 file:py-2 file:text-sm file:font-medium file:text-navy hover:file:bg-ivory-200"
              />
              <p className="mt-1 text-xs text-navy/70">JPEG, PNG, WebP or AVIF, max 5 MB.</p>
            </div>
            <div>
              <label htmlFor="images" className="text-sm font-medium">
                Gallery images
              </label>
              <input
                id="images"
                name="images"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                className="mt-1.5 block w-full text-sm text-navy/70 file:mr-3 file:border file:border-navy/20 file:bg-ivory file:px-3 file:py-2 file:text-sm file:font-medium file:text-navy hover:file:bg-ivory-200"
              />
              <p className="mt-1 text-xs text-navy/70">Up to 8 images in total (cover included), max 5 MB each.</p>
            </div>
          </div>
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
        <Link href="/admin/listings" className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
