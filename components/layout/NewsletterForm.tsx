"use client";

import { useActionState } from "react";
import {
  subscribeNewsletter,
  type NewsletterSubscribeState,
} from "@/app/newsletter/actions";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7BF2]/30";

export function NewsletterForm() {
  const [state, action, pending] = useActionState<NewsletterSubscribeState, FormData>(
    subscribeNewsletter,
    { status: "idle" },
  );

  return (
    <div>
      <form
        action={action}
        className="mx-auto mt-7 flex w-full max-w-[760px] items-center rounded-full bg-white shadow-[0_1px_3px_rgba(11,42,123,0.06)] focus-within:ring-2 focus-within:ring-[#1F7BF2]/30"
      >
        <label htmlFor="footer-email" className="sr-only">Email address</label>
        <input
          id="footer-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={320}
          placeholder="Enter your email address"
          className="h-[54px] min-w-0 flex-1 rounded-full bg-transparent px-6 text-[17px] text-[#0B2A7B] outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={pending}
          className={`-ml-4 h-[54px] shrink-0 rounded-full border border-slate-200 bg-white px-7 text-[17px] font-medium text-[#1F7BF2] shadow-[0_1px_3px_rgba(11,42,123,0.08)] disabled:cursor-not-allowed disabled:opacity-60 ${focus}`}
        >
          {pending ? "Subscribing…" : "Stay in touch"}
        </button>
      </form>
      {state.status !== "idle" ? (
        <p
          aria-live="polite"
          className={`mt-3 text-sm ${state.status === "error" ? "text-red-700" : "text-forest"}`}
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
