"use client";

import { useActionState } from "react";
import {
  replyInquiryByEmail,
  type InquiryReplyState,
} from "@/app/admin/(panel)/inquiries/actions";

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

export function InquiryReplyForm({
  inquiryId,
  inquiryType,
  subject,
  defaultChannel,
}: {
  inquiryId: string;
  inquiryType: "listing" | "contact";
  subject: string;
  defaultChannel: "EMAIL" | "IN_APP" | "BOTH";
}) {
  const [state, action, pending] = useActionState<InquiryReplyState, FormData>(
    replyInquiryByEmail,
    { status: "idle" },
  );

  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="id" value={inquiryId} />
      <input type="hidden" name="type" value={inquiryType} />
      <label htmlFor="replySubject" className={labelCls}>Subject</label>
      <input
        id="replySubject"
        name="subject"
        required
        minLength={3}
        maxLength={150}
        defaultValue={subject}
        className={inputCls}
      />
      <label htmlFor="replyBody" className={`${labelCls} mt-4 block`}>Reply</label>
      <textarea
        id="replyBody"
        name="body"
        required
        minLength={2}
        maxLength={5000}
        rows={6}
        className={`${inputCls} resize-y`}
      />
      <label htmlFor="replyChannel" className={`${labelCls} mt-4 block`}>Delivery channel</label>
      <select id="replyChannel" name="channel" defaultValue={defaultChannel} className={inputCls}>
        <option value="EMAIL">Email only</option>
        <option value="IN_APP">In-app only</option>
        <option value="BOTH">Email + in-app</option>
      </select>
      <button
        type="submit"
        disabled={pending}
        className="mt-3 inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:opacity-60"
      >
        {pending ? "Queueing…" : "Send email reply"}
      </button>
      {state.status === "error" ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">{state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p role="status" className="mt-3 text-sm font-medium text-forest">{state.message}</p>
      ) : null}
    </form>
  );
}
