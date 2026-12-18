"use client";

import { useActionState } from "react";
import {
  resendFailedEmail,
  type ResendEmailState,
} from "@/app/admin/(panel)/email-history/actions";

export function ResendEmailButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState<ResendEmailState, FormData>(
    resendFailedEmail,
    { status: "idle" },
  );

  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-9 items-center justify-center border border-navy/25 px-4 text-sm font-medium text-navy hover:border-forest hover:text-forest disabled:opacity-60"
      >
        {pending ? "Resending…" : "Resend"}
      </button>
      {state.status !== "idle" ? (
        <p
          aria-live="polite"
          className={`mt-2 text-xs ${state.status === "error" ? "text-red-700" : "text-forest"}`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
