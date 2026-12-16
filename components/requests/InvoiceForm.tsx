"use client";

import { useActionState } from "react";
import { addInvoice } from "@/app/admin/(panel)/requests/actions";
import { CURRENCIES, type InvoiceFormState } from "@/lib/engagement-validation";

const initial: InvoiceFormState = { status: "idle" };

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const primaryBtn =
  "inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60";

/** Staff form that records an invoice (record only — payment happens offline). */
export function InvoiceForm({ engagementId }: { engagementId: string }) {
  const [state, action, pending] = useActionState(addInvoice, initial);
  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const err = (n: "amount" | "currency" | "description" | "dueAt") =>
    errors[n] ? <p className="mt-1 text-xs font-medium text-red-800">{errors[n]}</p> : null;

  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="engagementId" value={engagementId} />
      {state.status === "error" && state.message ? (
        <div className="border-l-4 border-red-700 bg-white px-4 py-3 text-sm font-medium text-red-900" role="alert">
          {state.message}
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="i-amount" className={labelCls}>Amount</label>
          <input id="i-amount" name="amount" type="text" inputMode="decimal" required defaultValue={values.amount ?? ""} className={inputCls} placeholder="5000.00" />
          {err("amount")}
        </div>
        <div>
          <label htmlFor="i-currency" className={labelCls}>Currency</label>
          <select id="i-currency" name="currency" defaultValue={values.currency ?? "USD"} className={inputCls}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {err("currency")}
        </div>
        <div>
          <label htmlFor="i-dueAt" className={labelCls}>Due date (optional)</label>
          <input id="i-dueAt" name="dueAt" type="date" defaultValue={values.dueAt ?? ""} className={inputCls} />
          {err("dueAt")}
        </div>
      </div>
      <div>
        <label htmlFor="i-description" className={labelCls}>Description (optional)</label>
        <input id="i-description" name="description" type="text" maxLength={500} defaultValue={values.description ?? ""} className={inputCls} placeholder="e.g. Milestone 1 — discovery" />
        {err("description")}
      </div>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? "Recording…" : "Record invoice"}
      </button>
      <p className="text-xs text-navy/70">Record only — settle payment directly with Tensorafrica.</p>
    </form>
  );
}
