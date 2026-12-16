"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { SERVICE_REQUEST_CATEGORIES, type ServiceRequestField, type ServiceRequestFormState, type ServiceRequestMode } from "@/lib/service-request-validation";

const initial: ServiceRequestFormState = { status: "idle" };

const inputBase = "mt-2 block w-full border bg-white px-4 py-3 text-base text-navy";

type Props = {
  action: (prev: ServiceRequestFormState, form: FormData) => Promise<ServiceRequestFormState>;
  mode: ServiceRequestMode;
  /** Prefill for the dashboard variant (the signed-in user's profile). */
  defaults?: Partial<Record<ServiceRequestField, string>>;
  submitLabel?: string;
};

export function ServiceRequestForm({ mode, action, defaults, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, initial);
  const [openedAt] = useState(() => Date.now());
  const startedAtRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Public mode stamps a fill-time field; re-asserted after every render because
  // React resets the uncontrolled form when an action completes.
  useEffect(() => {
    if (startedAtRef.current) startedAtRef.current.value = String(openedAt);
  });
  useEffect(() => {
    if (state.status !== "idle") summaryRef.current?.focus();
  }, [state]);

  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const errorList = Object.entries(errors) as [ServiceRequestField, string][];

  const fieldProps = (n: ServiceRequestField) => ({
    id: n,
    name: n,
    "aria-invalid": errors[n] ? true : undefined,
    "aria-describedby": errors[n] ? `${n}-error` : undefined,
    className: `${inputBase} ${errors[n] ? "border-red-700" : "border-navy/30"}`,
  });
  const err = (n: ServiceRequestField) =>
    errors[n] ? (
      <p id={`${n}-error`} className="mt-2 text-sm font-medium text-red-800">{errors[n]}</p>
    ) : null;

  const val = (n: ServiceRequestField) => values[n] ?? defaults?.[n] ?? "";

  return (
    <form action={formAction} noValidate>
      {mode === "public" ? <input type="hidden" name="startedAt" ref={startedAtRef} defaultValue="" /> : null}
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

      <div className="space-y-6">
        <div>
          <label htmlFor="title" className="font-medium">What do you want built?</label>
          <input {...fieldProps("title")} type="text" required defaultValue={val("title")} maxLength={150} placeholder="e.g. Inventory management system" />
          {err("title")}
        </div>
        <div>
          <label htmlFor="category" className="font-medium">Type of help</label>
          <select {...fieldProps("category")} required defaultValue={val("category")}>
            <option value="" disabled>Select a category</option>
            {SERVICE_REQUEST_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {err("category")}
        </div>
        <div>
          <label htmlFor="description" className="font-medium">Describe the work</label>
          <textarea {...fieldProps("description")} rows={7} required defaultValue={val("description")} maxLength={8000} placeholder="Goals, users, must-have features, integrations, anything already in place…" />
          {err("description")}
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="budget" className="font-medium">
              Budget range <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("budget")} type="text" defaultValue={val("budget")} maxLength={120} placeholder="e.g. 20k–40k USD" />
            {err("budget")}
          </div>
          <div>
            <label htmlFor="timeline" className="font-medium">
              Timeline <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("timeline")} type="text" defaultValue={val("timeline")} maxLength={120} placeholder="e.g. 3 months" />
            {err("timeline")}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="font-medium">Full name</label>
            <input {...fieldProps("name")} type="text" autoComplete="name" required defaultValue={val("name")} maxLength={100} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="email" className="font-medium">Business email</label>
            <input {...fieldProps("email")} type="email" autoComplete="email" required defaultValue={val("email")} maxLength={254} />
            {err("email")}
          </div>
          <div>
            <label htmlFor="organisation" className="font-medium">
              Organisation <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("organisation")} type="text" autoComplete="organization" defaultValue={val("organisation")} maxLength={120} />
            {err("organisation")}
          </div>
          <div>
            <label htmlFor="phone" className="font-medium">
              Phone <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("phone")} type="tel" autoComplete="tel" defaultValue={val("phone")} maxLength={40} />
            {err("phone")}
          </div>
        </div>

        {/* Honeypot: hidden from people and assistive technology (public form only). */}
        {mode === "public" ? (
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label htmlFor="website">Leave this field empty</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
        ) : null}

        {mode === "public" ? (
          <div>
            <div className="flex items-start gap-3">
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
                consent to my details being used to respond to this request.
              </label>
            </div>
            {err("consent")}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center bg-navy px-8 font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Sending…" : (submitLabel ?? "Submit request")}
        </button>
      </div>
    </form>
  );
}
