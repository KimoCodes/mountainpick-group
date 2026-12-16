"use client";

import { useActionState } from "react";
import { fulfilOrder, type OrderFormState } from "@/app/admin/(panel)/orders/actions";

const initial: OrderFormState = { status: "idle" };

const inputCls =
  "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

/** Fulfilment panel on a pending order: license key, note and download file. */
export function FulfilForm({ orderId, defaultLicenseKey, defaultStaffNote }: { orderId: string; defaultLicenseKey?: string; defaultStaffNote?: string }) {
  const [state, action, pending] = useActionState(fulfilOrder, initial);

  return (
    <form action={action} className="space-y-4 border border-forest/40 bg-forest/5 p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-forest">Fulfil this order</h2>
      {state.status === "error" && state.message ? (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-900">
          {state.message}
        </p>
      ) : null}
      <input type="hidden" name="id" value={orderId} />

      <div>
        <label htmlFor="licenseKey" className={labelCls}>
          License key
        </label>
        <input
          id="licenseKey"
          name="licenseKey"
          type="text"
          maxLength={300}
          defaultValue={state.values?.licenseKey ?? defaultLicenseKey ?? ""}
          className={`${inputCls} mt-1 font-mono`}
          placeholder="TENSOR-XXXX-XXXX-XXXX"
        />
        <p className="mt-1 text-xs text-navy/60">Shown to the buyer on their order page once fulfilled.</p>
      </div>

      <div>
        <label htmlFor="staffNote" className={labelCls}>
          Internal note (not shown to the buyer)
        </label>
        <textarea
          id="staffNote"
          name="staffNote"
          rows={2}
          maxLength={2000}
          defaultValue={state.values?.staffNote ?? defaultStaffNote ?? ""}
          className={`${inputCls} mt-1`}
          placeholder="Payment reference, delivery context…"
        />
      </div>

      <div>
        <label htmlFor="download" className={labelCls}>
          Download file (optional — zip, pdf, doc…)
        </label>
        <input id="download" name="download" type="file" accept=".zip,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.ppt,.pptx" className="mt-1 block w-full text-sm text-navy" />
        <p className="mt-1 text-xs text-navy/60">At least a license key or a download is required to fulfil.</p>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center justify-center bg-forest px-6 text-sm font-medium text-ivory transition-colors hover:bg-forest/90 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Fulfilling…" : "Mark fulfilled & deliver"}
      </button>
    </form>
  );
}
