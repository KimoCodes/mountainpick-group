"use client";

import { useActionState } from "react";
import { updateDelivery, uploadDownload, type OrderFormState } from "@/app/admin/(panel)/orders/actions";

const initial: OrderFormState = { status: "idle" };

const inputCls =
  "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const btnCls = "inline-flex min-h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60";

/** Post-fulfilment corrections: edit license key / note, and replace the download file. */
export function DeliveryForm({
  orderId,
  licenseKey,
  staffNote,
}: {
  orderId: string;
  licenseKey: string;
  staffNote: string;
}) {
  const [saveState, saveAction, savePending] = useActionState(updateDelivery, initial);
  const [uploadState, uploadAction, uploadPending] = useActionState(uploadDownload, initial);

  return (
    <div className="space-y-6">
      <form action={saveAction} className="space-y-4 border border-navy/10 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">License &amp; note</h2>
        {saveState.status === "error" && saveState.message ? (
          <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-900">
            {saveState.message}
          </p>
        ) : null}
        <input type="hidden" name="id" value={orderId} />
        <div>
          <label htmlFor="edit-licenseKey" className={labelCls}>
            License key
          </label>
          <input
            id="edit-licenseKey"
            name="licenseKey"
            type="text"
            maxLength={300}
            defaultValue={saveState.values?.licenseKey ?? licenseKey}
            className={`${inputCls} mt-1 font-mono`}
          />
        </div>
        <div>
          <label htmlFor="edit-staffNote" className={labelCls}>
            Internal note (not shown to the buyer)
          </label>
          <textarea
            id="edit-staffNote"
            name="staffNote"
            rows={2}
            maxLength={2000}
            defaultValue={saveState.values?.staffNote ?? staffNote}
            className={`${inputCls} mt-1`}
          />
        </div>
        <button type="submit" disabled={savePending} className={btnCls}>
          {savePending ? "Saving…" : "Save details"}
        </button>
      </form>

      <form action={uploadAction} className="space-y-4 border border-navy/10 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Download file</h2>
        {uploadState.status === "error" && uploadState.message ? (
          <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-900">
            {uploadState.message}
          </p>
        ) : null}
        <input type="hidden" name="id" value={orderId} />
        <div>
          <label htmlFor="replace-download" className={labelCls}>
            Replace file (zip, pdf, doc…)
          </label>
          <input
            id="replace-download"
            name="download"
            type="file"
            accept=".zip,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.ppt,.pptx"
            className="mt-1 block w-full text-sm text-navy"
          />
        </div>
        <button type="submit" disabled={uploadPending} className={btnCls}>
          {uploadPending ? "Uploading…" : "Upload download"}
        </button>
      </form>
    </div>
  );
}
