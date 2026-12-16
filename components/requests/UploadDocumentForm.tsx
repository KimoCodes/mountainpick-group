"use client";

import { useActionState } from "react";
import { uploadDocument, type UploadState } from "@/app/admin/(panel)/requests/actions";

const initial: UploadState = { status: "idle" };

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

/** Staff upload for contracts and files on an engagement (max 10 MB, common document types). */
export function UploadDocumentForm({ engagementId }: { engagementId: string }) {
  const [state, action, pending] = useActionState(uploadDocument, initial);

  return (
    <form action={action} className="mt-4 space-y-4" encType="multipart/form-data">
      <input type="hidden" name="engagementId" value={engagementId} />
      {state.status === "error" && state.message ? (
        <div className="border-l-4 border-red-700 bg-white px-4 py-3 text-sm font-medium text-red-900" role="alert">
          {state.message}
        </div>
      ) : null}
      {state.status === "success" && state.message ? (
        <div className="border-l-4 border-forest bg-white px-4 py-3 text-sm font-medium text-forest" role="status">
          {state.message}
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="d-file" className={labelCls}>File (PDF, DOC(X), XLS(X), CSV, TXT, PPT(X), ZIP — max 10 MB)</label>
          <input id="d-file" name="file" type="file" required className={inputCls} />
        </div>
        <div>
          <label htmlFor="d-title" className={labelCls}>Title (defaults to the file name)</label>
          <input id="d-title" name="title" type="text" maxLength={150} className={inputCls} placeholder="e.g. Signed contract" />
        </div>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Uploading…" : "Upload document"}
      </button>
    </form>
  );
}
