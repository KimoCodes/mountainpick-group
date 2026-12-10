"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitSellerSubmission } from "@/app/sell/actions";
import { LISTING_CONDITION_LABELS } from "@/lib/listing-validation";
import {
  CURRENCIES,
  LISTING_CONDITIONS,
  type SellerFormValues,
  type SellerSubmitState,
} from "@/lib/seller-validation";

const initial: SellerSubmitState = { status: "idle" };

const inputBase = "mt-2 block w-full border bg-white px-4 py-3 text-base text-navy";

type FieldName = keyof SellerFormValues;

export function SellerSubmissionForm() {
  const [state, action, pending] = useActionState(submitSellerSubmission, initial);
  const [openedAt] = useState(() => Date.now());
  const startedAtRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Stamp = page-load time. Re-asserted after every render because React resets
  // the uncontrolled form when an action completes, which would otherwise clear
  // the field and make the next submit fail the server's timing check.
  useEffect(() => {
    if (startedAtRef.current) startedAtRef.current.value = String(openedAt);
  });
  useEffect(() => {
    if (state.status !== "idle") summaryRef.current?.focus();
  }, [state]);

  // Success with a tracking code: replace the form with the confirmation panel.
  if (state.status === "success") {
    return (
      <div className="border border-forest/40 bg-white p-6 sm:p-8" role="status">
        <p className="text-sm font-semibold uppercase tracking-wider text-forest">Submission received</p>
        <p className="mt-3 text-lg font-medium text-navy">{state.message ?? "Thank you — we will be in touch."}</p>
        {state.reference ? (
          <>
            <p className="mt-4 text-sm text-navy/70">
              Your tracking code — save it. Use it with your email address to check the review status at any time:
            </p>
            <p className="mt-3 inline-block border border-navy/20 bg-ivory px-5 py-3 font-mono text-xl font-semibold tracking-widest text-navy">
              {state.reference}
            </p>
            <p className="mt-4">
              <Link href="/sell/status" className="font-medium text-forest underline-offset-4 hover:underline">
                Check submission status →
              </Link>
            </p>
          </>
        ) : null}
      </div>
    );
  }

  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const errorList = Object.entries(errors) as [FieldName, string][];

  const fieldProps = (n: FieldName) => ({
    id: n,
    name: n,
    "aria-invalid": errors[n] ? true : undefined,
    "aria-describedby": errors[n] ? `${n}-error` : undefined,
    className: `${inputBase} ${errors[n] ? "border-red-700" : "border-navy/30"}`,
  });
  const err = (n: FieldName) =>
    errors[n] ? (
      <p id={`${n}-error`} className="mt-2 text-sm font-medium text-red-800">{errors[n]}</p>
    ) : null;

  return (
    <form action={action} noValidate>
      {/* Set to the load time by JavaScript; without JS it stays empty and the server asks for a reload. */}
      <input type="hidden" name="startedAt" ref={startedAtRef} defaultValue="" />

      <div ref={summaryRef} tabIndex={-1} role={state.status === "idle" ? undefined : "alert"} className="outline-none">
        {state.status !== "idle" && state.message ? (
          <div className="mb-8 border-l-4 border-red-700 bg-white px-5 py-4">
            <p className="font-medium text-red-900">{state.message}</p>
            {errorList.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {errorList.map(([n, m]) => (
                  <li key={n}><a href={`#${n}`} className="underline underline-offset-4">{m}</a></li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>

      <fieldset className="space-y-6 border-0 p-0">
        <legend className="text-sm font-semibold uppercase tracking-wider text-navy/70">Your details</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="font-medium">Full name</label>
            <input {...fieldProps("name")} type="text" autoComplete="name" required defaultValue={values.name ?? ""} maxLength={100} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="organisation" className="font-medium">
              Organisation <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("organisation")} type="text" autoComplete="organization" defaultValue={values.organisation ?? ""} maxLength={120} />
          </div>
          <div>
            <label htmlFor="email" className="font-medium">Email</label>
            <input {...fieldProps("email")} type="email" autoComplete="email" required defaultValue={values.email ?? ""} maxLength={254} />
            {err("email")}
          </div>
          <div>
            <label htmlFor="phone" className="font-medium">
              Phone <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("phone")} type="tel" autoComplete="tel" defaultValue={values.phone ?? ""} maxLength={40} />
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-10 space-y-6 border-0 p-0">
        <legend className="text-sm font-semibold uppercase tracking-wider text-navy/70">The project or item</legend>
        <div>
          <label htmlFor="title" className="font-medium">Title</label>
          <input {...fieldProps("title")} type="text" required defaultValue={values.title ?? ""} maxLength={120} placeholder="e.g. Coffee washing station, Kigali warehouse lease" />
          {err("title")}
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="font-medium">Category</label>
            <input {...fieldProps("category")} type="text" required defaultValue={values.category ?? ""} maxLength={60} placeholder="e.g. Agriculture, Vehicles, Equipment" />
            {err("category")}
          </div>
          <div>
            <label htmlFor="condition" className="font-medium">Condition</label>
            <select {...fieldProps("condition")} defaultValue={values.condition ?? "USED"}>
              {LISTING_CONDITIONS.map((c) => (
                <option key={c} value={c}>{LISTING_CONDITION_LABELS[c]}</option>
              ))}
            </select>
            {err("condition")}
          </div>
          <div>
            <label htmlFor="quantity" className="font-medium">
              Quantity <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("quantity")} type="text" defaultValue={values.quantity ?? ""} maxLength={80} placeholder="e.g. 3 units, 20 MT" />
          </div>
          <div>
            <label htmlFor="location" className="font-medium">
              Location <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("location")} type="text" defaultValue={values.location ?? ""} maxLength={120} placeholder="e.g. Kigali, Rwanda" />
          </div>
          <div>
            <label htmlFor="price" className="font-medium">
              Asking price <span className="font-normal text-navy/75">(optional — blank means on request)</span>
            </label>
            <input {...fieldProps("price")} type="text" inputMode="decimal" defaultValue={values.price ?? ""} maxLength={18} placeholder="e.g. 85000" />
            {err("price")}
          </div>
          <div>
            <label htmlFor="currency" className="font-medium">Currency</label>
            <select {...fieldProps("currency")} defaultValue={values.currency ?? "USD"}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {err("currency")}
          </div>
        </div>
        <div>
          <label htmlFor="description" className="font-medium">Description</label>
          <textarea {...fieldProps("description")} rows={8} required defaultValue={values.description ?? ""} maxLength={20000} placeholder="What is it, what state is it in, why should a buyer be interested, and any terms you already know you want." />
          {err("description")}
        </div>
        <div>
          <label htmlFor="documents" className="font-medium">
            Supporting documents <span className="font-normal text-navy/75">(optional — up to 5 files, 10 MB each)</span>
          </label>
          <input
            id="documents"
            name="documents"
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.ppt,.pptx,.zip"
            className="mt-2 block w-full text-sm text-navy/80 file:mr-4 file:cursor-pointer file:border file:border-navy/30 file:bg-ivory file:px-4 file:py-2 file:text-sm file:font-medium file:text-navy hover:file:bg-navy/5"
          />
          <p className="mt-2 text-sm text-navy/70">PDF, Office documents, CSV, text, PowerPoint or ZIP.</p>
        </div>
      </fieldset>

      {/* Honeypot: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-10 flex items-start gap-3">
        <input
          id="consent"
          name="consent"
          type="checkbox"
          required
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "consent-error" : undefined}
          className="mt-1.5 h-4 w-4"
        />
        <label htmlFor="consent" className="text-sm leading-relaxed">
          I have read the <Link href="/privacy" className="underline underline-offset-4">Privacy Policy</Link> and
          consent to my details being used to respond to this submission.
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex min-h-12 items-center justify-center bg-navy px-8 font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Submit project"}
      </button>
    </form>
  );
}
