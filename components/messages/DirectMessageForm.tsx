"use client";

import { useActionState } from "react";
import { sendDirectMessage, type DirectMessageState } from "@/app/dashboard/messages/actions";

const initial: DirectMessageState = { status: "idle" };

type Props = { recipientId: string };

/** Direct-message composer for a 1:1 developer thread. */
export function DirectMessageForm({ recipientId }: Props) {
  const [state, action, pending] = useActionState(sendDirectMessage, initial);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="recipientId" value={recipientId} />
      {state.status === "error" && state.message ? (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
          {state.message}
        </p>
      ) : null}
      <textarea
        name="body"
        rows={3}
        required
        maxLength={2000}
        defaultValue={state.values?.body ?? ""}
        className="block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy"
        placeholder="Write a message…"
      />
      {state.errors?.body ? (
        <p className="text-sm font-medium text-red-800">{state.errors.body}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
