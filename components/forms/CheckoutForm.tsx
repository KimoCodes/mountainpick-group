"use client";

import { useActionState } from "react";
import { placeOrder, type PlaceOrderState } from "@/app/buy-sell/[slug]/buy/actions";

type Tier = {
  id: string;
  name: string;
  price: string;
  rawPrice: string;
  currency: string;
  description: string;
};

type Props = {
  slug: string;
  tiers: Tier[];
  hasBasePrice: boolean;
  basePrice: string;
  licenseTerms: string | null;
};

const radioCls = "mt-0.5 h-4 w-4 shrink-0 border-navy/40 accent-navy";

/** Checkout form: tier choice + license consent. Payment happens offline. */
export function CheckoutForm({ slug, tiers, hasBasePrice, basePrice, licenseTerms }: Props) {
  const [state, formAction, pending] = useActionState(placeOrder, { status: "idle" as const } as PlaceOrderState);

  const defaultTierId = hasBasePrice ? "" : (tiers[0]?.id ?? "");

  return (
    <form action={formAction} className="space-y-6 border border-navy/10 bg-white p-6">
      <input type="hidden" name="slug" value={slug} />

      {state.status === "error" && state.message ? (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {state.message}
        </p>
      ) : null}

      {tiers.length > 0 ? (
        <fieldset>
          <legend className="text-sm font-semibold text-navy">
            {tiers.length > 0 ? "Choose an option" : "Your selection"}
          </legend>
          <div className="mt-3 space-y-3">
            {hasBasePrice ? (
              <label className="flex cursor-pointer items-start gap-3 border border-navy/15 bg-ivory p-4 hover:border-navy/40">
                <input
                  type="radio"
                  name="tierId"
                  value=""
                  defaultChecked={defaultTierId === ""}
                  className={radioCls}
                />
                <span className="flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium text-navy">Standard license</span>
                    <span className="font-semibold text-navy">{basePrice}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-navy/70">The product at its listed price.</span>
                </span>
              </label>
            ) : null}
            {tiers.map((tier) => (
              <label
                key={tier.id}
                className="flex cursor-pointer items-start gap-3 border border-navy/15 bg-ivory p-4 hover:border-navy/40"
              >
                <input
                  type="radio"
                  name="tierId"
                  value={tier.id}
                  defaultChecked={defaultTierId === tier.id}
                  className={radioCls}
                />
                <span className="flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium text-navy">{tier.name}</span>
                    <span className="font-semibold text-navy">{tier.price}</span>
                  </span>
                  {tier.description ? (
                    <span className="mt-0.5 block text-sm text-navy/70">{tier.description}</span>
                  ) : null}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p className="text-sm text-navy/70">
          Price: <span className="font-semibold text-navy">{basePrice}</span>
        </p>
      )}

      {licenseTerms ? (
        <div>
          <h2 className="text-sm font-semibold text-navy">License terms</h2>
          <div className="mt-2 max-h-56 overflow-y-auto border border-navy/15 bg-ivory-200 p-4 text-sm leading-relaxed text-navy/80">
            <p className="whitespace-pre-wrap">{licenseTerms}</p>
          </div>
        </div>
      ) : null}

      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-4 w-4 shrink-0 border-navy/40 accent-navy"
          aria-describedby={state.errors?.consent ? "consent-error" : undefined}
        />
        <span className="text-sm text-navy/85">
          I have read and accept the license terms{licenseTerms ? " above" : ""} for this product.
        </span>
      </label>
      {state.errors?.consent ? (
        <p id="consent-error" className="-mt-4 text-sm font-medium text-red-800">
          {state.errors.consent}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center bg-gold px-8 text-sm font-semibold text-navy transition-colors hover:bg-gold/90 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Placing order…" : "Place order"}
        </button>
        <p className="text-xs text-navy/70">Payment is arranged offline after you order.</p>
      </div>
    </form>
  );
}
