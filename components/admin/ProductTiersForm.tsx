"use client";

import { useActionState, useState } from "react";
import { saveProductTiers, type TiersState } from "@/app/admin/(panel)/listings/actions";
import { CURRENCIES, MAX_PRODUCT_TIERS } from "@/lib/listing-validation";

type Tier = { id: string; name: string; price: string; currency: string; description: string };

type Props = {
  listingId: string;
  initial: Tier[];
};

const inputBase = "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:ring-1 focus:ring-navy";

function emptyRow(): Tier {
  return { id: "", name: "", price: "", currency: "USD", description: "" };
}

/** Replace-all editor for a product's pricing tiers (admin, listing edit page). */
export function ProductTiersForm({ listingId, initial }: Props) {
  const action = saveProductTiers.bind(null, listingId);
  const [state, formAction, pending] = useActionState(action, { status: "idle" as const } as TiersState);
  const [rows, setRows] = useState<Tier[]>(initial.length > 0 ? initial : [emptyRow()]);

  // After a successful save the server returns the persisted rows (with real ids).
  // Sync during render (React's "adjusting state when props change" pattern) — no effect.
  const [synced, setSynced] = useState<TiersState>(state);
  if (synced !== state) {
    setSynced(state);
    if (state.status === "success" && state.rows) setRows(state.rows);
  }

  const update = (index: number, patch: Partial<Tier>) =>
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const remove = (index: number) =>
    setRows((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [emptyRow()];
    });
  const addRow = () => setRows((prev) => (prev.length >= MAX_PRODUCT_TIERS ? prev : [...prev, emptyRow()]));

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="tiers" value={JSON.stringify(rows)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Pricing tiers</h2>
          <p className="mt-1 text-xs text-navy/70">
            Optional. When tiers exist buyers choose one at checkout instead of the base price.
          </p>
        </div>
        <button
          type="button"
          onClick={addRow}
          disabled={rows.length >= MAX_PRODUCT_TIERS}
          className="border border-navy/30 px-3 py-1.5 text-xs font-medium text-navy hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add tier
        </button>
      </div>

      {state.status !== "idle" && state.message ? (
        <p
          role="status"
          className={`border-l-4 px-4 py-2.5 text-sm ${state.status === "error" ? "border-red-700 bg-red-50 text-red-900" : "border-forest bg-green-50 text-green-900"}`}
        >
          {state.message}
        </p>
      ) : null}

      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li key={index} className="border border-navy/10 bg-ivory p-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_10rem_7rem]">
              <div>
                <label htmlFor={`tier-name-${index}`} className="text-xs font-medium text-navy/70">
                  Tier name
                </label>
                <input
                  id={`tier-name-${index}`}
                  type="text"
                  maxLength={60}
                  placeholder="e.g. Pro"
                  className={`${inputBase} mt-1`}
                  value={row.name}
                  onChange={(e) => update(index, { name: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor={`tier-price-${index}`} className="text-xs font-medium text-navy/70">
                  Price
                </label>
                <input
                  id={`tier-price-${index}`}
                  type="text"
                  inputMode="decimal"
                  maxLength={18}
                  placeholder="49.99"
                  className={`${inputBase} mt-1`}
                  value={row.price}
                  onChange={(e) => update(index, { price: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor={`tier-currency-${index}`} className="text-xs font-medium text-navy/70">
                  Currency
                </label>
                <select
                  id={`tier-currency-${index}`}
                  className={`${inputBase} mt-1`}
                  value={row.currency}
                  onChange={(e) => update(index, { currency: e.target.value })}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3 flex items-end gap-3">
              <div className="flex-1">
                <label htmlFor={`tier-desc-${index}`} className="text-xs font-medium text-navy/70">
                  What is included <span className="font-normal">(optional)</span>
                </label>
                <input
                  id={`tier-desc-${index}`}
                  type="text"
                  maxLength={300}
                  className={`${inputBase} mt-1`}
                  value={row.description}
                  onChange={(e) => update(index, { description: e.target.value })}
                />
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                className="mb-0.5 border border-red-800/30 px-3 py-1.5 text-xs font-medium text-red-900 hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save tiers"}
        </button>
        <span className="text-xs text-navy/70">
          {rows.length}/{MAX_PRODUCT_TIERS} tiers. Removing a row deletes that tier.
        </span>
      </div>
    </form>
  );
}
