"use client";

import { useActionState } from "react";
import { deleteAccount, type DeleteAccountState } from "@/app/dashboard/profile/actions";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<DeleteAccountState, FormData>(
    deleteAccount,
    { status: "idle" },
  );

  return (
    <section className="border border-red-300 bg-white p-6">
      <h2 className="text-lg font-semibold text-red-800">Delete account</h2>
      <p className="mt-2 text-sm text-navy/70">
        This permanently deletes your account and session. You cannot undo this action.
      </p>
      <form action={action} className="mt-5">
        <label htmlFor="delete-password" className="text-xs font-semibold uppercase tracking-wider text-navy/70">
          Password
        </label>
        <input
          id="delete-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none"
        />
        <label className="mt-4 flex items-start gap-2 text-sm text-navy/80">
          <input type="checkbox" name="confirm" value="true" required className="mt-0.5" />
          <span>I understand this permanently deletes my account.</span>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="mt-4 inline-flex h-11 items-center justify-center bg-red-800 px-5 text-sm font-medium text-white hover:bg-red-900 disabled:opacity-60"
        >
          {pending ? "Deleting…" : "Delete my account"}
        </button>
        {state.status === "error" ? (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">{state.message}</p>
        ) : null}
      </form>
    </section>
  );
}
