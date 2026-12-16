"use client";

import { useActionState } from "react";
import { sendProposal } from "@/app/admin/(panel)/requests/actions";
import { CURRENCIES, type ProposalFormState } from "@/lib/proposal-validation";

const initial: ProposalFormState = { status: "idle" };

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const primaryBtn =
  "inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60";

/** Staff form that sends a proposal (quote) for a service request. */
export function ProposalForm({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(sendProposal, initial);
  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const err = (n: "summary" | "amount" | "currency" | "validUntil" | "notes") =>
    errors[n] ? <p className="mt-1 text-xs font-medium text-red-800">{errors[n]}</p> : null;

  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="requestId" value={requestId} />
      {state.status === "error" && state.message ? (
        <div className="border-l-4 border-red-700 bg-white px-4 py-3 text-sm font-medium text-red-900" role="alert">
          {state.message}
        </div>
      ) : null}
      <div>
        <label htmlFor="summary" className={labelCls}>Scope of work</label>
        <textarea
          id="summary"
          name="summary"
          rows={5}
          required
          maxLength={4000}
          defaultValue={values.summary ?? ""}
          className={inputCls}
          placeholder="What will be built, deliverables, assumptions…"
        />
        {err("summary")}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="amount" className={labelCls}>Amount</label>
          <input id="amount" name="amount" type="text" inputMode="decimal" required defaultValue={values.amount ?? ""} className={inputCls} placeholder="24500.00" />
          {err("amount")}
        </div>
        <div>
          <label htmlFor="currency" className={labelCls}>Currency</label>
          <select id="currency" name="currency" defaultValue={values.currency ?? "USD"} className={inputCls}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {err("currency")}
        </div>
        <div>
          <label htmlFor="validUntil" className={labelCls}>Valid until (optional)</label>
          <input id="validUntil" name="validUntil" type="date" defaultValue={values.validUntil ?? ""} className={inputCls} />
          {err("validUntil")}
        </div>
      </div>
      <div>
        <label htmlFor="notes" className={labelCls}>Terms & notes (optional)</label>
        <textarea id="notes" name="notes" rows={3} maxLength={4000} defaultValue={values.notes ?? ""} className={inputCls} placeholder="Payment schedule, ownership, assumptions…" />
        {err("notes")}
      </div>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? "Sending…" : "Send proposal"}
      </button>
      <p className="text-xs text-navy/70">The client is notified and accepts or declines from their dashboard.</p>
    </form>
  );
}
