"use client";

import { useActionState } from "react";
import { staffReplyTicket, type StaffReplyState } from "@/app/admin/(panel)/support/actions";
import type { TicketMessageView } from "@/lib/support";

const initial: StaffReplyState = { status: "idle" };

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Staff side of a support thread: history plus a reply box (hidden when closed). */
export function StaffTicketThread({
  ticketId,
  messages,
  closed,
}: {
  ticketId: string;
  messages: TicketMessageView[];
  closed: boolean;
}) {
  const [state, action, pending] = useActionState(staffReplyTicket, initial);

  return (
    <div>
      <ul className="space-y-4">
        {messages.length === 0 ? (
          <li className="border border-dashed border-navy/20 bg-ivory p-5 text-sm text-navy/70">No messages yet.</li>
        ) : null}
        {messages.map((m) => (
          <li
            key={m.id}
            className={`max-w-[85%] border px-4 py-3 text-sm leading-relaxed ${m.fromStaff ? "ml-auto border-forest/30 bg-forest/10" : "border-navy/10 bg-white"}`}
          >
            <p className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-navy/60">
              <span>{m.fromStaff ? (m.authorName ?? "You (staff)") : (m.authorName ?? "Buyer")}</span>
              <span className="font-normal normal-case tracking-normal">{timeFormat.format(m.createdAt)}</span>
            </p>
            <p className="whitespace-pre-wrap text-navy">{m.body}</p>
          </li>
        ))}
      </ul>

      {closed ? (
        <p className="mt-6 border border-navy/15 bg-ivory px-4 py-3 text-sm text-navy/70">
          This ticket is closed. Reopen it above to reply.
        </p>
      ) : (
        <form action={action} className="mt-6">
          <input type="hidden" name="id" value={ticketId} />
          <label htmlFor="staff-reply" className="font-medium">
            Reply to the buyer
          </label>
          <textarea
            id="staff-reply"
            name="body"
            rows={4}
            required
            maxLength={5000}
            defaultValue={state.values?.body ?? ""}
            aria-invalid={state.status === "error" ? true : undefined}
            className="mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy"
            placeholder="Answer the buyer…"
          />
          <label htmlFor="staff-reply-channel" className="mt-4 block font-medium">
            Delivery channel
          </label>
          <select
            id="staff-reply-channel"
            name="channel"
            defaultValue="BOTH"
            className="mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy"
          >
            <option value="EMAIL">Email only</option>
            <option value="IN_APP">In-app only</option>
            <option value="BOTH">Email + in-app</option>
          </select>
          {state.status === "error" && state.message ? (
            <p className="mt-2 text-sm font-medium text-red-800" role="alert">
              {state.message}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="mt-4 inline-flex min-h-11 items-center justify-center bg-forest px-6 text-sm font-medium text-ivory transition-colors hover:bg-forest/90 disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send reply"}
          </button>
        </form>
      )}
    </div>
  );
}
