"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitListingInquiry } from "@/app/buy-sell/actions";
import type { ListingInquiryField, ListingInquiryState } from "@/lib/listing-validation";

const initial: ListingInquiryState = { status: "idle" };

const inputBase = "mt-2 block w-full border bg-white px-4 py-3 text-base text-navy";

type Props = {
  listingSlug: string;
  listingTitle: string;
};

export function ListingInquiryForm({ listingSlug, listingTitle }: Props) {
  const [state, action, pending] = useActionState(submitListingInquiry, initial);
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

  if (state.status === "success") {
    return (
      <div className="border border-forest/40 bg-forest/10 px-6 py-6" role="status">
        <p className="font-medium text-forest">{state.message}</p>
        {state.reference ? (
          <>
            <p className="mt-4 text-sm text-navy/70">
              Your tracking code — save it. Use it with your email address to check the status at any time:
            </p>
            <p className="mt-3 inline-block border border-navy/20 bg-ivory px-5 py-3 font-mono text-xl font-semibold tracking-widest text-navy">
              {state.reference}
            </p>
            <p className="mt-4">
              <Link href="/track" className="font-medium text-forest underline-offset-4 hover:underline">
                Check inquiry status →
              </Link>
            </p>
          </>
        ) : null}
        <p className="mt-4 text-sm text-navy/70">
          Keep browsing other listings while you wait for a reply — we will email you at the address you provided.
        </p>
      </div>
    );
  }

  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const errorList = Object.entries(errors) as [ListingInquiryField, string][];

  const fieldProps = (n: ListingInquiryField) => ({
    id: `inquiry-${n}`,
    name: n,
    "aria-invalid": errors[n] ? true : undefined,
    "aria-describedby": errors[n] ? `inquiry-${n}-error` : undefined,
    className: `${inputBase} ${errors[n] ? "border-red-700" : "border-navy/30"}`,
  });
  const err = (n: ListingInquiryField) =>
    errors[n] ? (
      <p id={`inquiry-${n}-error`} className="mt-2 text-sm font-medium text-red-800">{errors[n]}</p>
    ) : null;

  return (
    <form action={action} noValidate>
      <input type="hidden" name="listing" value={listingSlug} />
      {/* Set to the load time by JavaScript; without JS it stays empty and the server asks for a reload. */}
      <input type="hidden" name="startedAt" ref={startedAtRef} defaultValue="" />
      <div ref={summaryRef} tabIndex={-1} role={state.status === "idle" ? undefined : "alert"} className="outline-none">
        {state.status === "error" && state.message ? (
          <div className="mb-6 border-l-4 border-red-700 bg-white px-5 py-4">
            <p className="font-medium text-red-900">{state.message}</p>
            {errorList.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {errorList.map(([n, m]) => (
                  <li key={n}><a href={`#inquiry-${n}`} className="underline underline-offset-4">{m}</a></li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
        {state.status === "unavailable" && state.message ? (
          <div className="mb-6 border-l-4 border-gold bg-ivory-200 px-5 py-4">
            <p className="font-medium text-navy">{state.message}</p>
          </div>
        ) : null}
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="inquiry-name" className="font-medium">Full name</label>
          <input {...fieldProps("name")} type="text" autoComplete="name" required defaultValue={values.name ?? ""} maxLength={100} />
          {err("name")}
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="inquiry-email" className="font-medium">Email</label>
            <input {...fieldProps("email")} type="email" autoComplete="email" required defaultValue={values.email ?? ""} maxLength={254} />
            {err("email")}
          </div>
          <div>
            <label htmlFor="inquiry-phone" className="font-medium">
              Phone <span className="font-normal text-navy/75">(optional)</span>
            </label>
            <input {...fieldProps("phone")} type="tel" autoComplete="tel" defaultValue={values.phone ?? ""} maxLength={40} />
            {err("phone")}
          </div>
        </div>
        <div>
          <label htmlFor="inquiry-message" className="font-medium">Message</label>
          <textarea
            {...fieldProps("message")}
            rows={5}
            required
            defaultValue={values.message ?? ""}
            maxLength={5000}
            placeholder={`I am interested in "${listingTitle}". Please share…`}
          />
          {err("message")}
        </div>

        {/* Honeypot: hidden from people and assistive technology. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="inquiry-website">Leave this field empty</label>
          <input id="inquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 w-full items-center justify-center bg-gold px-8 text-sm font-medium text-navy transition-colors hover:bg-[#dcc799] disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send inquiry"}
        </button>
        <p className="text-xs leading-relaxed text-navy/70">
          Your details are used only to respond to this inquiry, in line with the{" "}
          <a href="/privacy" className="underline underline-offset-4">Privacy Policy</a>.
        </p>
      </div>
    </form>
  );
}
