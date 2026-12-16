"use client";

import { useActionState } from "react";
import { createTicket } from "@/app/dashboard/support/actions";
import type { TicketFormState } from "@/lib/support-validation";

const initial: TicketFormState = { status: "idle" };

type Props = {
  orderId?: string;
  listingId?: string;
  /** Short context line, e.g. the order or product title. */
  contextLabel: string;
};

/** New support ticket form (buyer dashboard). */
export function NewTicketForm({ orderId, listingId, contextLabel }: Props) {
  const [state, action, pending] = useActionState(createTicket, initial);
  const errors = state.errors ?? {};
  const values = state.values ?? {};

  return (
    <form action={action} className="space-y-5 border border-navy/10 bg-white p-6">
      {orderId ? <input type="hidden" name="orderId" value={orderId} /> : null}
      {listingId ? <input type="hidden" name="listingId" value={listingId} /> : null}

      {state.status === "error" && state.message ? (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {state.message}
        </p>
      ) : null}

      <p className="text-sm text-navy/70">
        Related to: <span className="font-medium text-navy">{contextLabel}</span>
      </p>

      <div>
        <label htmlFor="subject" className="text-sm font-medium">
          Subject *
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          maxLength={120}
          defaultValue={values.subject ?? ""}
          aria-invalid={errors.subject ? true : undefined}
          aria-describedby={errors.subject ? "subject-error" : undefined}
          className={`mt-1.5 block w-full border bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy ${errors.subject ? "border-red-700" : "border-navy/30"}`}
          placeholder="License key does not activate"
        />
        {errors.subject ? (
          <p id="subject-error" className="mt-1.5 text-sm font-medium text-red-800">
            {errors.subject}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="ticket-body" className="text-sm font-medium">
          How can we help? *
        </label>
        <textarea
          id="ticket-body"
          name="body"
          rows={6}
          required
          maxLength={5000}
          defaultValue={values.body ?? ""}
          aria-invalid={errors.body ? true : undefined}
          aria-describedby={errors.body ? "body-error" : undefined}
          className={`mt-1.5 block w-full border bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy ${errors.body ? "border-red-700" : "border-navy/30"}`}
          placeholder="Describe the problem, what you expected and what happened…"
        />
        {errors.body ? (
          <p id="body-error" className="mt-1.5 text-sm font-medium text-red-800">
            {errors.body}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Opening…" : "Open ticket"}
      </button>
    </form>
  );
}
