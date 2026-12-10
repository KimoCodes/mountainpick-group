"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitEnquiry } from "@/app/contact/actions";
import { enquiryCategories } from "@/lib/content";
import type { ContactState, FieldName } from "@/lib/contact-validation";

const initial: ContactState = { status: "idle" };

const inputBase = "mt-2 block w-full border bg-white px-4 py-3 text-base text-navy";

type Props = {
  /** Set when the visitor arrived from a project detail page (?project=slug). */
  projectRef?: { slug: string; title: string };
  defaultCategory?: string;
  defaultSubject?: string;
};

export function ContactForm({ projectRef, defaultCategory, defaultSubject }: Props) {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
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
      {projectRef ? (
        <>
          <input type="hidden" name="project" value={projectRef.slug} />
          <div className="mb-6 border-l-4 border-gold bg-ivory-200 px-5 py-4">
            <p className="text-sm font-medium text-navy">Enquiry about a project: {projectRef.title}</p>
            <p className="mt-1 text-sm text-navy/70">This reference will be attached to your message.</p>
          </div>
        </>
      ) : null}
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
          <label htmlFor="email" className="font-medium">Business email</label>
          <input {...fieldProps("email")} type="email" autoComplete="email" required defaultValue={values.email ?? ""} maxLength={254} />
          {err("email")}
        </div>
        <div>
          <label htmlFor="category" className="font-medium">Enquiry category</label>
          <select {...fieldProps("category")} required defaultValue={values.category ?? defaultCategory ?? ""}>
            <option value="" disabled>Select a category</option>
            {enquiryCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {err("category")}
        </div>
        <div>
          <label htmlFor="subject" className="font-medium">Subject</label>
          <input {...fieldProps("subject")} type="text" required defaultValue={values.subject ?? defaultSubject ?? ""} maxLength={150} />
          {err("subject")}
        </div>
        <div>
          <label htmlFor="message" className="font-medium">Message</label>
          <textarea {...fieldProps("message")} rows={7} required defaultValue={values.message ?? ""} maxLength={5000} />
          {err("message")}
        </div>

        {/* Honeypot: hidden from people and assistive technology. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="website">Leave this field empty</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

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
              consent to my details being used to respond to this enquiry.
            </label>
          </div>
          {err("consent")}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center bg-navy px-8 font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}
