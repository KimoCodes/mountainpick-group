"use client";

import { useActionState } from "react";
import {
  sendNewsletterCampaign,
  type NewsletterCampaignState,
} from "@/app/admin/(panel)/newsletter/actions";

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

export function NewsletterCampaignForm({ activeSubscriberCount }: { activeSubscriberCount: number }) {
  const [state, action, pending] = useActionState<NewsletterCampaignState, FormData>(
    sendNewsletterCampaign,
    { status: "idle" },
  );

  return (
    <form action={action} className="mt-5 space-y-5">
      <div>
        <label htmlFor="newsletter-subject" className={labelCls}>Subject</label>
        <input
          id="newsletter-subject"
          name="subject"
          required
          minLength={3}
          maxLength={150}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="newsletter-body" className={labelCls}>Message</label>
        <textarea
          id="newsletter-body"
          name="body"
          required
          minLength={2}
          maxLength={5000}
          rows={9}
          className={`${inputCls} resize-y`}
        />
      </div>
      {activeSubscriberCount >= 5 ? (
        <label className="flex items-start gap-2 text-sm font-medium text-navy">
          <input type="checkbox" name="confirmed" className="mt-0.5" />
          <span>I confirm sending to exactly {activeSubscriberCount} active subscribers.</span>
        </label>
      ) : null}
      <input type="hidden" name="confirmedRecipientCount" value={activeSubscriberCount} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Queuing…" : "Send newsletter"}
      </button>
      {state.status !== "idle" ? (
        <p
          aria-live="polite"
          className={`text-sm ${state.status === "error" ? "text-red-700" : "text-forest"}`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
