"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { signup, type SignupState } from "@/app/signup/actions";
import { SELF_SIGNUP_ROLE_LABELS, SELF_SIGNUP_ROLES } from "@/lib/roles";
import { SIGNUP_MIN_PASSWORD } from "@/lib/signup-validation";

const initial: SignupState = { status: "idle" };

const field =
  "mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

type FieldName = "name" | "email" | "password" | "role";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, initial);
  const [openedAt] = useState(() => Date.now());
  const startedAtRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (startedAtRef.current) startedAtRef.current.value = String(openedAt);
  });
  useEffect(() => {
    if (state.status !== "idle") summaryRef.current?.focus();
  }, [state]);

  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};
  const errorList = Object.entries(errors) as [FieldName, string][];

  const fieldProps = (n: FieldName) => ({
    id: n,
    name: n,
    defaultValue: values[n] ?? "",
    "aria-invalid": errors[n] ? true : undefined,
    "aria-describedby": errors[n] ? `${n}-error` : undefined,
    className: `${field} ${errors[n] ? "border-red-700" : ""}`,
  });
  const err = (n: FieldName) =>
    errors[n] ? (
      <p id={`${n}-error`} className="mt-2 text-sm font-medium text-red-800">{errors[n]}</p>
    ) : null;

  return (
    <form action={action} className="border border-navy/10 bg-white p-6">
      <input type="hidden" name="startedAt" ref={startedAtRef} value={openedAt} />
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      />

      <div ref={summaryRef} tabIndex={-1}>
        {state.status === "error" && state.message ? (
          <div role="alert" className="mb-5 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
            {state.message}
          </div>
        ) : null}
        {errorList.length > 0 ? (
          <div role="alert" className="mb-5 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900">
            <p className="font-medium">Please correct the following:</p>
            <ul className="mt-1 list-inside list-disc">
              {errorList.map(([n, m]) => (
                <li key={n}>
                  <a href={`#${n}`} className="underline">
                    {m}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <label htmlFor="name" className="text-sm font-medium">
        Full name
      </label>
      <input {...fieldProps("name")} type="text" autoComplete="name" required autoFocus />
      {err("name")}

      <label htmlFor="email" className="mt-4 block text-sm font-medium">
        Email
      </label>
      <input {...fieldProps("email")} type="email" autoComplete="email" required />
      {err("email")}

      <label htmlFor="password" className="mt-4 block text-sm font-medium">
        Password
      </label>
      <input
        {...fieldProps("password")}
        type="password"
        autoComplete="new-password"
        minLength={SIGNUP_MIN_PASSWORD}
        required
      />
      <p className="mt-1.5 text-xs text-navy/60">At least {SIGNUP_MIN_PASSWORD} characters.</p>
      {err("password")}

      <label htmlFor="role" className="mt-4 block text-sm font-medium">
        I am registering as
      </label>
      <select {...fieldProps("role")} required defaultValue={values.role ?? ""}>
        <option value="" disabled>
          Choose an account type…
        </option>
        {SELF_SIGNUP_ROLES.map((role) => (
          <option key={role} value={role}>
            {SELF_SIGNUP_ROLE_LABELS[role]}
          </option>
        ))}
      </select>
      {err("role")}

      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center bg-navy px-8 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Creating account…" : "Create account"}
      </button>

      <p className="mt-4 text-sm text-navy/70">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
