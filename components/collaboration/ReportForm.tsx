"use client";

import { useActionState } from "react";
import { reportTarget, type ReportState } from "@/app/collaboration/actions";
import { REPORT_REASONS, REPORT_REASON_LABELS } from "@/lib/collab-validation";

const initial: ReportState = { status: "idle" };

const inputCls =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

type Props = { targetType: "user" | "project" | "direct" | "project-message"; targetId: string; label?: string };

/** Collapsible moderation-report form (signed-in users). */
export function ReportForm({ targetType, targetId, label = "Report" }: Props) {
  const [state, action, pending] = useActionState(reportTarget, initial);

  return (
    <details className="group">
      <summary className="cursor-pointer text-sm font-medium text-navy/70 underline-offset-4 hover:text-navy hover:underline">
        {label}
      </summary>
      <form action={action} className="mt-3 space-y-3 border border-navy/15 bg-white p-4">
        <input type="hidden" name="targetType" value={targetType} />
        <input type="hidden" name="targetId" value={targetId} />
        {state.status === "error" && state.message ? (
          <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
            {state.message}
          </p>
        ) : null}
        {state.status === "success" && state.message ? (
          <p role="status" className="border-l-4 border-forest bg-green-50 px-3 py-2 text-sm font-medium text-green-900">
            {state.message}
          </p>
        ) : null}
        <div>
          <label htmlFor={`report-reason-${targetId}`} className="text-sm font-medium text-navy">
            Reason *
          </label>
          <select
            id={`report-reason-${targetId}`}
            name="reason"
            required
            defaultValue={state.values?.reason ?? ""}
            className={inputCls}
          >
            <option value="" disabled>
              Choose a reason…
            </option>
            {REPORT_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {REPORT_REASON_LABELS[reason]}
              </option>
            ))}
          </select>
          {state.errors?.reason ? (
            <p className="mt-1.5 text-sm font-medium text-red-800">{state.errors.reason}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor={`report-details-${targetId}`} className="text-sm font-medium text-navy">
            What happened? *
          </label>
          <textarea
            id={`report-details-${targetId}`}
            name="details"
            rows={3}
            required
            maxLength={2000}
            defaultValue={state.values?.details ?? ""}
            className={inputCls}
            placeholder="Describe the issue so our team can review it…"
          />
          {state.errors?.details ? (
            <p className="mt-1.5 text-sm font-medium text-red-800">{state.errors.details}</p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-10 items-center justify-center border border-navy/30 px-4 text-sm font-medium text-navy transition-colors hover:bg-ivory disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Filing…" : "File report"}
        </button>
      </form>
    </details>
  );
}
