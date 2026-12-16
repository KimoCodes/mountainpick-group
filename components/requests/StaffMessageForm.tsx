"use client";

import { useActionState } from "react";
import { sendStaffMessage } from "@/app/admin/(panel)/requests/actions";
import type { MessageFormState } from "@/lib/engagement-validation";

const initial: MessageFormState = { status: "idle" };

/** Staff side of the request message thread. */
export function StaffMessageForm({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(sendStaffMessage, initial);

  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="requestId" value={requestId} />
      <label htmlFor="staff-body" className="text-xs font-semibold uppercase tracking-wider text-navy/70">
        Reply as Tensorafrica
      </label>
      <textarea
        id="staff-body"
        name="body"
        rows={4}
        required
        maxLength={5000}
        defaultValue={state.values?.body ?? ""}
        aria-invalid={state.status === "error" ? true : undefined}
        className="mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
        placeholder="The client is notified immediately…"
      />
      {state.status === "error" && state.message ? (
        <p className="mt-1 text-xs font-medium text-red-800" role="alert">{state.message}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-3 inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send reply"}
      </button>
    </form>
  );
}
