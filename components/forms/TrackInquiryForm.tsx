"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { trackInquiry, type TrackInquiryState } from "@/app/track/actions";
import { INQUIRY_STATUS_LABELS, type InquiryStatus } from "@/lib/inquiry-workflow";
import { SERVICE_REQUEST_STATUS_LABELS, type ServiceRequestStatus } from "@/lib/service-request-validation";

const initial: TrackInquiryState = { status: "idle" };

const STATUS_EXPLANATION: Record<string, string> = {
  NEW: "We have received your inquiry and it is waiting for our team to pick it up.",
  OPEN: "Our team is working on your inquiry and will reply by email.",
  FOLLOW_UP: "We are following up on your inquiry and may contact you at the email address you provided.",
  CLOSED: "This inquiry has been closed. Reply to our email or send a new inquiry if you still need help.",
  SUBMITTED: "We have received your project request and it is waiting for our team to review it.",
  IN_REVIEW: "Our team is reviewing your project request and will respond with a proposal.",
  PROPOSED: "A proposal for your request is waiting for your response. Sign in to your dashboard to accept or decline it.",
  ACCEPTED: "Your request was accepted — the engagement is active and the work is underway.",
  DECLINED: "The proposal for this request was declined. We may follow up with a revised one.",
};

function StatusChip({ status }: { status: string }) {
  const chip =
    status === "OPEN"
      ? "border-forest/40 bg-forest/10 text-forest"
      : status === "FOLLOW_UP"
        ? "border-gold bg-gold/25 text-gold-600"
        : status === "CLOSED"
          ? "border-navy/20 bg-ivory-200 text-navy/60"
          : status === "PROPOSED" || status === "ACCEPTED"
            ? "border-forest/40 bg-forest/10 text-forest"
            : "border-navy/30 bg-navy/10 text-navy";
  const label =
    INQUIRY_STATUS_LABELS[status as InquiryStatus] ??
    SERVICE_REQUEST_STATUS_LABELS[status as ServiceRequestStatus] ??
    status;
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${chip}`}>
      {label}
    </span>
  );
}

export function TrackInquiryForm() {
  const [state, action, pending] = useActionState(trackInquiry, initial);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") summaryRef.current?.focus();
  }, [state]);

  if (state.status === "found" && state.inquiry) {
    const q = state.inquiry;
    return (
      <div className="border border-navy/10 bg-white p-6 sm:p-8" role="status">
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip status={q.status} />
          <span className="font-mono text-sm font-semibold tracking-widest text-navy/70">{q.reference}</span>
          <span className="text-sm text-navy/60">
            {q.kind === "listing" ? "Listing inquiry" : q.kind === "request" ? "Project request" : "General enquiry"}
          </span>
        </div>
        <h2 className="mt-4 text-xl font-semibold text-navy">{q.title}</h2>
        <p className="mt-3 leading-relaxed text-navy/80">
          {STATUS_EXPLANATION[q.status as InquiryStatus] ?? ""}
        </p>
        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2 text-sm text-navy/70 sm:grid-cols-2">
          <div>
            <dt className="font-medium text-navy">Submitted</dt>
            <dd>{q.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</dd>
          </div>
          <div>
            <dt className="font-medium text-navy">Last updated</dt>
            <dd>{q.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</dd>
          </div>
        </dl>
        {q.listingSlug ? (
          <p className="mt-5">
            <Link href={`/buy-sell/${q.listingSlug}`} className="font-medium text-forest underline-offset-4 hover:underline">
              View the listing →
            </Link>
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 text-sm font-medium text-navy/70 underline-offset-4 hover:underline"
        >
          Check another inquiry
        </button>
      </div>
    );
  }

  return (
    <form action={action} noValidate>
      <div ref={summaryRef} tabIndex={-1} role={state.status === "idle" ? undefined : "alert"} className="outline-none">
        {state.status === "error" && state.message ? (
          <div className="mb-6 border-l-4 border-red-700 bg-white px-5 py-4">
            <p className="font-medium text-red-900">{state.message}</p>
          </div>
        ) : null}
      </div>

      <div>
        <label htmlFor="reference" className="font-medium">Tracking code</label>
        <input
          id="reference"
          name="reference"
          type="text"
          required
          maxLength={20}
          placeholder="MP-XXXXXXXX"
          autoComplete="off"
          className="mt-2 block w-full border border-navy/30 bg-white px-4 py-3 font-mono tracking-widest text-navy uppercase focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
        />
      </div>
      <div className="mt-6">
        <label htmlFor="email" className="font-medium">Email address used for the inquiry</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className="mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex min-h-12 items-center justify-center bg-navy px-8 font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Checking…" : "Check status"}
      </button>
    </form>
  );
}
