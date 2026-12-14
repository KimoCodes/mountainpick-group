"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/login/actions";

const initial: LoginState = { status: "idle" };

const field =
  "mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <form action={action} className="border border-navy/10 bg-white p-6">
      <div ref={(el) => el?.focus()} tabIndex={-1}>
        {state.status === "error" && state.message ? (
          <div role="alert" className="mb-5 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
            {state.message}
          </div>
        ) : null}
      </div>
      <label htmlFor="email" className="text-sm font-medium">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="username"
        required
        autoFocus
        className={field}
      />
      <label htmlFor="password" className="mt-4 block text-sm font-medium">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        className={field}
      />
      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center bg-navy px-8 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="mt-4 text-sm text-navy/70">
        New to Tensorafrica?{" "}
        <Link href="/signup" className="font-medium text-forest hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
