"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { trackSubmission, type TrackState } from "@/app/sell/actions";
import { SUBMISSION_STATUS_LABELS, type SubmissionStatus } from "@/lib/seller-validation";

const initial: TrackState = { status: "idle" };

const STATUS_EXPLANATION: Record<SubmissionStatus, string> = {
  RECEIVED: "We have received your submission and will review it shortly.",
  UNDER_REVIEW: "Our team is reviewing your submission and may contact you at the email address you provided.",
  APPROVED: "Your submission has been approved. If a public listing is not live yet, we are preparing it and will be in touch.",
  REJECTED: "We have decided not to take this submission forward. You are welcome to submit a different project.",
};

function StatusChip({ status }: { status: string }) {
  const chip =
    status === "APPROVED"
      ? "border-forest/40 bg-forest/10 text-forest"
      : status === "REJECTED"
        ? "border-red-800/30 bg-red-50 text-red-800"
        : status === "UNDER_REVIEW"
          ? "border-gold bg-gold/25 text-gold-600"
          : "border-navy/30 bg-navy/10 text-navy";
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${chip}`}>
      {SUBMISSION_STATUS_LABELS[status as SubmissionStatus] ?? status}
    </span>
  );
}

export function TrackSubmissionForm() {
  const [state, action, pending] = useActionState(trackSubmission, initial);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") summaryRef.current?.focus();
  }, [state]);

  if (state.status === "found" && state.submission) {
    const s = state.submission;
    return (
      <div className="border border-navy/10 bg-white p-6 sm:p-8" role="status">
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip status={s.status} />
          <span className="font-mono text-sm font-semibold tracking-widest text-navy/70">{s.reference}</span>
        </div>
        <h2 className="mt-4 text-xl font-semibold text-navy">{s.title}</h2>
        <p className="mt-3 leading-relaxed text-navy/80">
          {STATUS_EXPLANATION[s.status as SubmissionStatus] ?? ""}
        </p>
        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2 text-sm text-navy/70 sm:grid-cols-2">
          <div>
            <dt className="font-medium text-navy">Submitted</dt>
            <dd>{s.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</dd>
          </div>
          <div>
            <dt className="font-medium text-navy">Last updated</dt>
            <dd>{s.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</dd>
          </div>
        </dl>
        {s.listingSlug ? (
          <p className="mt-5">
            <Link href={`/buy-sell/${s.listingSlug}`} className="font-medium text-forest underline-offset-4 hover:underline">
              View the live listing →
            </Link>
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 text-sm font-medium text-navy/70 underline-offset-4 hover:underline"
        >
          Check another submission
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
        <label htmlFor="email" className="font-medium">Email address used for the submission</label>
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
