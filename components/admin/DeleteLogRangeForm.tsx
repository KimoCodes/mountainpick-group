"use client";

import { useActionState } from "react";
import {
  deleteLogRange,
  type DeleteLogRangeState,
} from "@/app/admin/(panel)/logs/actions";

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

export function DeleteLogRangeForm() {
  const [state, action, pending] = useActionState<DeleteLogRangeState, FormData>(
    deleteLogRange,
    { status: "idle" },
  );

  return (
    <form
      action={action}
      className="mt-5"
      onSubmit={(event) => {
        const form = event.currentTarget;
        const startDate = String(new FormData(form).get("startDate") ?? "");
        const endDate = String(new FormData(form).get("endDate") ?? "");
        if (!window.confirm(`Delete admin action logs from ${startDate} through ${endDate}? This cannot be undone.`)) {
          event.preventDefault();
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="log-start-date" className={labelCls}>Start date (UTC)</label>
          <input id="log-start-date" name="startDate" type="date" required className={inputCls} />
        </div>
        <div>
          <label htmlFor="log-end-date" className={labelCls}>End date (UTC)</label>
          <input id="log-end-date" name="endDate" type="date" required className={inputCls} />
        </div>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-4 inline-flex min-h-10 items-center justify-center border border-red-800/40 bg-white px-5 text-sm font-medium text-red-900 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Deleting..." : "Delete selected range"}
      </button>
      {state.status !== "idle" ? (
        <p
          aria-live="polite"
          className={`mt-3 text-sm ${state.status === "error" ? "text-red-700" : "text-forest"}`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
