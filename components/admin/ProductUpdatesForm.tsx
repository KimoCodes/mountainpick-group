"use client";

import { useActionState, useRef } from "react";
import { addProductUpdate, deleteProductUpdate, type ProductUpdateFormState } from "@/app/admin/(panel)/listings/actions";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";
import type { ProductUpdateField } from "@/lib/listing-validation";

type ExistingUpdate = { id: string; version: string; notes: string; createdAt: Date };

type Props = {
  listingId: string;
  updates: ExistingUpdate[];
};

const inputBase = "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:ring-1 focus:ring-navy";

/** Changelog entries shown as "What's new" on the product page. */
export function ProductUpdatesForm({ listingId, updates }: Props) {
  const action = addProductUpdate.bind(null, listingId);
  const [state, formAction, pending] = useActionState(action, { status: "idle" as const } as ProductUpdateFormState);
  const versionRef = useRef<HTMLInputElement>(null);

  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const err = (name: ProductUpdateField) =>
    errors[name] ? (
      <p id={`${name}-error`} className="mt-1 text-xs font-medium text-red-800">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Product updates</h2>
        <p className="mt-1 text-xs text-navy/70">Release notes shown as “What’s new” on the public product page.</p>
      </div>

      <form action={formAction} className="space-y-3 border border-navy/10 bg-ivory p-4">
        {state.status === "error" && state.message ? (
          <p role="alert" className="border-l-4 border-red-700 bg-white px-3 py-2 text-sm text-red-900">
            {state.message}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[10rem_1fr]">
          <div>
            <label htmlFor="version" className="text-xs font-medium text-navy/70">
              Version
            </label>
            <input
              id="version"
              ref={versionRef}
              name="version"
              type="text"
              required
              maxLength={40}
              placeholder="1.1.0"
              className={`${inputBase} mt-1 ${errors.version ? "border-red-700" : ""}`}
              defaultValue={values.version ?? ""}
              aria-describedby={errors.version ? "version-error" : undefined}
            />
            {err("version")}
          </div>
          <div>
            <label htmlFor="notes" className="text-xs font-medium text-navy/70">
              What changed
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              required
              maxLength={2000}
              placeholder="Fixed export bug, improved search speed…"
              className={`${inputBase} mt-1 ${errors.notes ? "border-red-700" : ""}`}
              defaultValue={values.notes ?? ""}
              aria-describedby={errors.notes ? "notes-error" : undefined}
            />
            {err("notes")}
          </div>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-9 items-center justify-center bg-navy px-4 text-xs font-medium text-ivory hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add update"}
        </button>
      </form>

      {updates.length > 0 ? (
        <ul className="space-y-3">
          {updates.map((update) => (
            <li key={update.id} className="flex items-start justify-between gap-4 border border-navy/10 bg-white p-4">
              <div>
                <p className="text-sm font-semibold">
                  {update.version}
                  <span className="ml-2 font-normal text-navy/70">
                    {update.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-navy/70">{update.notes}</p>
              </div>
              <ConfirmFormButton
                action={deleteProductUpdate}
                confirmMessage="Delete this update entry?"
                fields={{ id: update.id, listingId }}
                className="shrink-0 border border-red-800/30 px-3 py-1.5 text-xs font-medium text-red-900 hover:bg-red-50"
              >
                Delete
              </ConfirmFormButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-navy/70">No updates posted yet.</p>
      )}
    </div>
  );
}
