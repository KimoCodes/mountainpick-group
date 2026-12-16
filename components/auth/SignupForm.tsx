// "use client";

// import Link from "next/link";
// import { useActionState, useEffect, useRef, useState } from "react";
// import { signup, type SignupState } from "@/app/signup/actions";
// import { SELF_SIGNUP_ROLE_LABELS, SELF_SIGNUP_ROLES } from "@/lib/roles";
// import { SIGNUP_MIN_PASSWORD } from "@/lib/signup-validation";

// const initial: SignupState = { status: "idle" };

// const field =
//   "mt-2 block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

// type FieldName = "name" | "email" | "password" | "role";

// export function SignupForm() {
//   const [state, action, pending] = useActionState(signup, initial);
//   const [openedAt] = useState(() => Date.now());
//   const startedAtRef = useRef<HTMLInputElement>(null);
//   const summaryRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (startedAtRef.current) startedAtRef.current.value = String(openedAt);
//   });
//   useEffect(() => {
//     if (state.status !== "idle") summaryRef.current?.focus();
//   }, [state]);

//   const errors = state.fieldErrors ?? {};
//   const values = state.values ?? {};
//   const errorList = Object.entries(errors) as [FieldName, string][];

//   const fieldProps = (n: FieldName) => ({
//     id: n,
//     name: n,
//     defaultValue: values[n] ?? "",
//     "aria-invalid": errors[n] ? true : undefined,
//     "aria-describedby": errors[n] ? `${n}-error` : undefined,
//     className: `${field} ${errors[n] ? "border-red-700" : ""}`,
//   });
//   const err = (n: FieldName) =>
//     errors[n] ? (
//       <p id={`${n}-error`} className="mt-2 text-sm font-medium text-red-800">{errors[n]}</p>
//     ) : null;

//   return (
//     <form action={action} className="border border-navy/10 bg-white p-6">
//       <input type="hidden" name="startedAt" ref={startedAtRef} />
//       {/* Honeypot */}
//       <input
//         type="text"
//         name="website"
//         tabIndex={-1}
//         autoComplete="off"
//         aria-hidden="true"
//         className="absolute -left-[9999px] h-px w-px overflow-hidden"
//       />

//       <div ref={summaryRef} tabIndex={-1}>
//         {state.status === "error" && state.message ? (
//           <div role="alert" className="mb-5 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
//             {state.message}
//           </div>
//         ) : null}
//         {errorList.length > 0 ? (
//           <div role="alert" className="mb-5 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900">
//             <p className="font-medium">Please correct the following:</p>
//             <ul className="mt-1 list-inside list-disc">
//               {errorList.map(([n, m]) => (
//                 <li key={n}>
//                   <a href={`#${n}`} className="underline">
//                     {m}
//                   </a>
//                 </li>
//               ))}
//             </ul>
//           </div>
//         ) : null}
//       </div>

//       <label htmlFor="name" className="text-sm font-medium">
//         Full name
//       </label>
//       <input {...fieldProps("name")} type="text" autoComplete="name" required autoFocus />
//       {err("name")}

//       <label htmlFor="email" className="mt-4 block text-sm font-medium">
//         Email
//       </label>
//       <input {...fieldProps("email")} type="email" autoComplete="email" required />
//       {err("email")}

//       <label htmlFor="password" className="mt-4 block text-sm font-medium">
//         Password
//       </label>
//       <input
//         {...fieldProps("password")}
//         type="password"
//         autoComplete="new-password"
//         minLength={SIGNUP_MIN_PASSWORD}
//         required
//       />
//       <p className="mt-1.5 text-xs text-navy/60">At least {SIGNUP_MIN_PASSWORD} characters.</p>
//       {err("password")}

//       <label htmlFor="role" className="mt-4 block text-sm font-medium">
//         I am registering as
//       </label>
//       <select {...fieldProps("role")} required>
//         <option value="" disabled>
//           Choose an account type…
//         </option>
//         {SELF_SIGNUP_ROLES.map((role) => (
//           <option key={role} value={role}>
//             {SELF_SIGNUP_ROLE_LABELS[role]}
//           </option>
//         ))}
//       </select>
//       {err("role")}

//       <button
//         type="submit"
//         disabled={pending}
//         className="mt-6 inline-flex min-h-12 w-full items-center justify-center bg-navy px-8 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
//       >
//         {pending ? "Creating account…" : "Create account"}
//       </button>

//       <p className="mt-4 text-sm text-navy/70">
//         Already have an account?{" "}
//         <Link href="/login" className="font-medium text-forest hover:underline">
//           Sign in
//         </Link>
//       </p>
//     </form>
//   );
// }



"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { signup, type SignupState } from "@/app/signup/actions";
import { SELF_SIGNUP_ROLE_LABELS, SELF_SIGNUP_ROLES } from "@/lib/roles";
import { SIGNUP_MIN_PASSWORD } from "@/lib/signup-validation";
import { AuthShell } from "./AuthShell";
import { PhotoField } from "./PhotoField";

const COUNTRIES = [
  { name: "Rwanda", code: "250" },
  { name: "Kenya", code: "254" },
  { name: "Uganda", code: "256" },
  { name: "Tanzania", code: "255" },
  { name: "Burundi", code: "257" },
  { name: "DR Congo", code: "243" },
  { name: "Nigeria", code: "234" },
  { name: "Ghana", code: "233" },
  { name: "South Africa", code: "27" },
  { name: "United States", code: "1" },
  { name: "United Kingdom", code: "44" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const idle: SignupState = { status: "idle" };

const pill =
  "h-[65px] w-full rounded-full border border-slate-200 bg-white px-6 text-[19px] text-[#0B2A7B] outline-none placeholder:text-slate-400 focus:border-[#1F7BF2] focus:ring-2 focus:ring-[#1F7BF2]/20";

const primaryBtn =
  "h-[64px] w-full rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] text-lg font-semibold text-white transition disabled:cursor-not-allowed disabled:from-[#8F9CC4] disabled:to-[#9EC8F7] disabled:opacity-90";

function Field({ label, htmlFor, children, hint }: { label: string; htmlFor: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-[17px] font-medium text-slate-900">
        {label}
      </label>
      {children}
      {hint && <p className="mt-2 text-sm leading-snug text-slate-500">{hint}</p>}
    </div>
  );
}

function PasswordInput({ id, value, onChange, placeholder }: { id: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        autoComplete="new-password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${pill} pr-14`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {show && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

type SocialProvider = "google" | "linkedin" | "github";

export function SignupFlow({ onSocial }: { onSocial?: (provider: SocialProvider) => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [openedAt] = useState(() => Date.now());

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [country, setCountry] = useState("250");
  const [phone, setPhone] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [agree, setAgree] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const profileError =
    !first.trim() || !last.trim() ? "Enter your first and last name."
    : phone && !/^\d{6,12}$/.test(phone) ? "Enter digits only for your phone number."
    : pw.length < SIGNUP_MIN_PASSWORD ? `Password must be at least ${SIGNUP_MIN_PASSWORD} characters.`
    : pw !== pw2 ? "Passwords do not match."
    : "";

  const submitProfile = (e: FormEvent) => {
    e.preventDefault();
    if (profileError) return setError(profileError);
    setError("");

    startTransition(async () => {
      const fd = new FormData();
      fd.set("name", `${first.trim()} ${last.trim()}`);
      fd.set("email", email.trim().toLowerCase());
      fd.set("password", pw);
      fd.set("role", role);
      fd.set("startedAt", String(openedAt));
      fd.set("website", website);
      if (phone) fd.set("phone", `+${country}${phone}`); // international format
      if (photo) fd.set("image", await toDataUrl(photo));

      // On success the action calls redirect("/dashboard") and this never returns.
      const res = await signup(idle, fd);
      if (res.status !== "error") return;

      const fe = res.fieldErrors ?? {};
      if (fe.email) setStep(1);
      else if (fe.role) setStep(2);
      setError(res.message ?? Object.values(fe)[0] ?? "Registration failed. Please try again.");
    });
  };

  const errorBox = error && (
    <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
      {error}{" "}
      {/already exists/i.test(error) && (
        <Link href="/login" className="font-medium underline">Sign in</Link>
      )}
    </p>
  );

  const signInLink = (
    <p className="text-center text-[17px] text-slate-700">
      Already have an account?{" "}
      <Link href="/login" className="font-medium text-[#1F7BF2]">Sign in</Link>
    </p>
  );

  if (step === 1) {
    return (
      <AuthShell>
        <form
          onSubmit={(e) => { e.preventDefault(); setError(""); setStep(2); }}
          noValidate
        >
          <StepBadge n={1} />
          <h1 className="mt-4 text-[40px] font-bold leading-tight">Let&apos;s get started</h1>
          <p className="mt-3 text-xl leading-snug text-slate-500">
            Enter your email address to begin your registration
          </p>
          <div className="mt-10">
            <Field label="Email address" htmlFor="email">
              <input
                id="email" type="email" autoComplete="email" inputMode="email" autoFocus
                value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address" className={pill}
              />
            </Field>
          </div>
          <button type="submit" disabled={!EMAIL_RE.test(email.trim())} className={`${primaryBtn} mt-6`}>
            Continue
          </button>
          {errorBox}
          <div className="mt-8">{signInLink}</div>
        </form>
      </AuthShell>
    );
  }

  if (step === 2) {
    return (
      <AuthShell>
        <form onSubmit={(e) => { e.preventDefault(); setError(""); setStep(3); }}>
          <BackButton onClick={() => { setStep(1); setError(""); }} />
          <StepBadge n={2} />
          <h1 className="mt-4 text-[40px] font-bold leading-tight">How will you use {"Tensorafrica"}?</h1>
          <p className="mt-3 text-xl leading-snug text-slate-500">
            Choose the account type that fits you best
          </p>
          <fieldset className="mt-10 space-y-3">
            <legend className="sr-only">Account type</legend>
            {SELF_SIGNUP_ROLES.map((r) => (
              <label
                key={r}
                className={`flex cursor-pointer items-center gap-4 rounded-full border px-6 py-5 text-[19px] transition ${
                  role === r ? "border-[#1F7BF2] bg-[#E8F1FE] text-[#0B2A7B]" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio" name="role" value={r} checked={role === r}
                  onChange={() => setRole(r)} className="h-5 w-5 accent-[#1F7BF2]"
                />
                {SELF_SIGNUP_ROLE_LABELS[r]}
              </label>
            ))}
          </fieldset>
          <button type="submit" disabled={!role} className={`${primaryBtn} mt-8`}>
            Continue
          </button>
          {errorBox}
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell align="top">
      <form onSubmit={submitProfile} noValidate>
        <BackButton onClick={() => { setStep(2); setError(""); }} />
        <StepBadge n={3} />
        <h1 className="mt-4 text-[40px] font-bold leading-tight">Complete your profile</h1>
        <p className="mt-3 text-xl text-slate-500">Fill in your details to get started</p>

        {/* Honeypot */}
        <input
          type="text" tabIndex={-1} autoComplete="off" aria-hidden="true"
          value={website} onChange={(e) => setWebsite(e.target.value)}
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
        />

        <div className="mt-10 space-y-6">
          <div className="grid grid-cols-2 gap-5">
            <Field label="First name" htmlFor="first">
              <input id="first" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} placeholder="John" className={pill} />
            </Field>
            <Field label="Last name" htmlFor="last">
              <input id="last" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} placeholder="Doe" className={pill} />
            </Field>
          </div>

          <Field label="Email" htmlFor="email3">
            <input id="email3" value={email} readOnly className={`${pill} bg-slate-100`} />
          </Field>

          <Field
            label="Phone number"
            htmlFor="phone"
            hint={`Calling code +${country}. Enter digits only; the number is saved in international format.`}
          >
            <div className="flex h-[76px] items-center rounded-full border border-slate-200 bg-white px-5 focus-within:border-[#1F7BF2] focus-within:ring-2 focus-within:ring-[#1F7BF2]/20">
              <select
                aria-label="Country calling code"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="bg-transparent text-[18px] outline-none"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.name} value={c.code}>{c.name} +{c.code}</option>
                ))}
              </select>
              <input
                id="phone" inputMode="numeric" autoComplete="tel-national"
                value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="788 000 000" className="ml-3 min-w-0 flex-1 bg-transparent text-[18px] outline-none placeholder:text-slate-400"
              />
            </div>
          </Field>

          <Field label="Password" htmlFor="pw">
            <PasswordInput id="pw" value={pw} onChange={setPw} placeholder="Create a strong password" />
          </Field>
          <Field label="Confirm password" htmlFor="pw2">
            <PasswordInput id="pw2" value={pw2} onChange={setPw2} placeholder="Confirm password" />
          </Field>

          <PhotoField onChange={setPhoto} />

          <label className="flex items-center gap-3 text-[17px] text-slate-800">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-5 w-5 rounded border-slate-300 accent-[#1F7BF2]" />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="text-[#1F7BF2]">Terms &amp; Conditions</Link> and{" "}
              <Link href="/privacy" className="text-[#1F7BF2]">Privacy Policy</Link>
            </span>
          </label>
        </div>

        <button type="submit" disabled={pending || !agree} className={`${primaryBtn} mt-10`}>
          {pending ? "Creating account…" : "Get started"}
        </button>
        {errorBox}

        {onSocial && (
          <>
            <div className="my-10 flex items-center gap-4 text-slate-500">
              <span className="h-px flex-1 bg-slate-200" />or continue with<span className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="space-y-4">
              {(["google", "linkedin", "github"] as const).map((p) => (
                <button
                  key={p} type="button" onClick={() => onSocial(p)}
                  className="flex h-[64px] w-full items-center justify-center gap-3 rounded-full border border-slate-200 text-lg font-medium text-slate-900 hover:bg-slate-50"
                >
                  Continue with {p === "github" ? "GitHub" : p === "linkedin" ? "LinkedIn" : "Google"}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-10">{signInLink}</div>
      </form>
    </AuthShell>
  );
}

function StepBadge({ n }: { n: number }) {
  return (
    <span className="inline-block rounded-full bg-[#E8F1FE] px-3 py-1 text-sm font-semibold text-[#1F7BF2]">
      Step {n} of 3
    </span>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mb-8 flex items-center gap-2 text-lg font-medium text-[#1F7BF2]">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="m15 5-7 7 7 7" />
      </svg>
      Back
    </button>
  );
}