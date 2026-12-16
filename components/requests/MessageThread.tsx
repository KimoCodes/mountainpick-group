"use client";

import { useActionState } from "react";
import { sendClientMessage } from "@/app/dashboard/requests/actions";
import type { MessageFormState } from "@/lib/engagement-validation";
import type { RequestMessageView } from "@/lib/service-requests";

const initial: MessageFormState = { status: "idle" };

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Client side of the request message thread: history plus a reply box. */
export function MessageThread({ requestId, messages }: { requestId: string; messages: RequestMessageView[] }) {
  const [state, action, pending] = useActionState(sendClientMessage, initial);

  return (
    <div>
      <ul className="space-y-4">
        {messages.length === 0 ? (
          <li className="border border-dashed border-navy/20 bg-ivory p-5 text-sm text-navy/70">
            No messages yet — ask a question about your request or engagement here.
          </li>
        ) : null}
        {messages.map((m) => (
          <li
            key={m.id}
            className={`max-w-[85%] border px-4 py-3 text-sm leading-relaxed ${m.fromStaff ? "border-navy/10 bg-white" : "ml-auto border-forest/30 bg-forest/10"}`}
          >
            <p className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-navy/60">
              <span>{m.fromStaff ? (m.senderName ?? "Tensorafrica") : (m.senderName ?? "You")}</span>
              <span className="font-normal normal-case tracking-normal">{timeFormat.format(m.createdAt)}</span>
            </p>
            <p className="whitespace-pre-wrap text-navy">{m.body}</p>
          </li>
        ))}
      </ul>

      <form action={action} className="mt-6">
        <input type="hidden" name="requestId" value={requestId} />
        <label htmlFor="body" className="font-medium">
          Reply to the Tensorafrica team
        </label>
        <textarea
          id="body"
          name="body"
          rows={4}
          required
          maxLength={5000}
          defaultValue={state.values?.body ?? ""}
          aria-invalid={state.status === "error" ? true : undefined}
          className="mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy"
          placeholder="Ask a question or add context…"
        />
        {state.status === "error" && state.message ? (
          <p className="mt-2 text-sm font-medium text-red-800" role="alert">
            {state.message}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="mt-4 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}
