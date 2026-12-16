"use client";

import { useActionState } from "react";
import { submitCollaborationRequest, type CollabRequestState } from "@/app/collaboration/actions";

const initial: CollabRequestState = { status: "idle" };

const inputCls =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

type Props = { projectId: string };

/** Join-request composer shown to signed-in developers on an open project. */
export function CollabRequestForm({ projectId }: Props) {
  const [state, action, pending] = useActionState(submitCollaborationRequest, initial);

  return (
    <form action={action} className="space-y-4 border border-navy/15 bg-white p-5">
      <input type="hidden" name="projectId" value={projectId} />
      {state.status === "error" && state.message ? (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p role="status" className="border-l-4 border-forest bg-green-50 px-4 py-3 text-sm font-medium text-green-900">
          {state.message}
        </p>
      ) : null}
      <div>
        <label htmlFor="collab-request-message" className="text-sm font-medium text-navy">
          Why should you join this project? *
        </label>
        <textarea
          id="collab-request-message"
          name="message"
          rows={4}
          required
          maxLength={2000}
          defaultValue={state.values?.message ?? ""}
          className={inputCls}
          placeholder="Introduce yourself, the role you would take, and what you bring…"
        />
        {state.errors?.message ? (
          <p className="mt-1.5 text-sm font-medium text-red-800">{state.errors.message}</p>
        ) : null}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send collaboration request"}
      </button>
    </form>
  );
}
