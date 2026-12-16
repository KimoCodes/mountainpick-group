"use client";

import { useActionState } from "react";
import { addMilestone } from "@/app/admin/(panel)/requests/actions";
import type { MilestoneFormState } from "@/lib/engagement-validation";

const initial: MilestoneFormState = { status: "idle" };

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const primaryBtn =
  "inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60";

/** Staff form that adds a milestone to an engagement. */
export function MilestoneForm({ engagementId }: { engagementId: string }) {
  const [state, action, pending] = useActionState(addMilestone, initial);
  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const err = (n: "title" | "description" | "dueDate") =>
    errors[n] ? <p className="mt-1 text-xs font-medium text-red-800">{errors[n]}</p> : null;

  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="engagementId" value={engagementId} />
      {state.status === "error" && state.message ? (
        <div className="border-l-4 border-red-700 bg-white px-4 py-3 text-sm font-medium text-red-900" role="alert">
          {state.message}
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="m-title" className={labelCls}>Milestone title</label>
          <input id="m-title" name="title" type="text" required maxLength={150} defaultValue={values.title ?? ""} className={inputCls} placeholder="e.g. Database schema" />
          {err("title")}
        </div>
        <div>
          <label htmlFor="m-dueDate" className={labelCls}>Due date (optional)</label>
          <input id="m-dueDate" name="dueDate" type="date" defaultValue={values.dueDate ?? ""} className={inputCls} />
          {err("dueDate")}
        </div>
      </div>
      <div>
        <label htmlFor="m-description" className={labelCls}>Description (optional)</label>
        <textarea id="m-description" name="description" rows={2} maxLength={2000} defaultValue={values.description ?? ""} className={inputCls} />
        {err("description")}
      </div>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? "Adding…" : "Add milestone"}
      </button>
    </form>
  );
}
