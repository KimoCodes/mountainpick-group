"use client";

import { useActionState } from "react";
import {
  saveEmailPreferences,
  type EmailPreferencesState,
} from "@/app/dashboard/profile/actions";

export function EmailPreferencesForm({
  generalUpdatesOptedOut,
  newsletterOptedOut,
}: {
  generalUpdatesOptedOut: boolean;
  newsletterOptedOut: boolean;
}) {
  const [state, action, pending] = useActionState<EmailPreferencesState, FormData>(
    saveEmailPreferences,
    { status: "idle" },
  );

  return (
    <form action={action} className="mt-5 space-y-4">
      <label className="flex items-start gap-3 text-sm text-navy/80">
        <input
          type="checkbox"
          name="generalUpdates"
          defaultChecked={!generalUpdatesOptedOut}
          className="mt-0.5"
        />
        <span>
          <span className="font-medium">General updates</span>
          <span className="block text-xs text-navy/60">
            Non-essential platform news and updates. Essential replies and security emails are always sent.
          </span>
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm text-navy/80">
        <input
          type="checkbox"
          name="newsletter"
          defaultChecked={!newsletterOptedOut}
          className="mt-0.5"
        />
        <span>
          <span className="font-medium">Newsletters and bulk messages</span>
          <span className="block text-xs text-navy/60">
            Marketing and newsletter campaigns.
          </span>
        </span>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save email preferences"}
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
