"use client";

import { useActionState } from "react";
import { replyTicket, type TicketReplyState } from "@/app/dashboard/support/actions";
import type { TicketMessageView } from "@/lib/support";

const initial: TicketReplyState = { status: "idle" };

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Buyer side of a support thread: history plus a reply box (hidden when closed). */
export function TicketThread({
  ticketId,
  messages,
  closed,
}: {
  ticketId: string;
  messages: TicketMessageView[];
  closed: boolean;
}) {
  const [state, action, pending] = useActionState(replyTicket, initial);

  return (
    <div>
      <ul className="space-y-4">
        {messages.length === 0 ? (
          <li className="border border-dashed border-navy/20 bg-ivory p-5 text-sm text-navy/70">No messages yet.</li>
        ) : null}
        {messages.map((m) => (
          <li
            key={m.id}
            className={`max-w-[85%] border px-4 py-3 text-sm leading-relaxed ${m.fromStaff ? "border-navy/10 bg-white" : "ml-auto border-forest/30 bg-forest/10"}`}
          >
            <p className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-navy/60">
              <span>{m.fromStaff ? (m.authorName ?? "Tensorafrica") : (m.authorName ?? "You")}</span>
              <span className="font-normal normal-case tracking-normal">{timeFormat.format(m.createdAt)}</span>
            </p>
            <p className="whitespace-pre-wrap text-navy">{m.body}</p>
          </li>
        ))}
      </ul>

      {closed ? (
        <p className="mt-6 border border-navy/15 bg-ivory px-4 py-3 text-sm text-navy/70">
          This ticket is closed. Reopen it above if you need more help.
        </p>
      ) : (
        <form action={action} className="mt-6">
          <input type="hidden" name="id" value={ticketId} />
          <label htmlFor="ticket-reply" className="font-medium">
            Your reply
          </label>
          <textarea
            id="ticket-reply"
            name="body"
            rows={4}
            required
            maxLength={5000}
            defaultValue={state.values?.body ?? ""}
            aria-invalid={state.status === "error" ? true : undefined}
            className="mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy"
            placeholder="Add more detail or answer the team…"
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
            {pending ? "Sending…" : "Send reply"}
          </button>
        </form>
      )}
    </div>
  );
}
