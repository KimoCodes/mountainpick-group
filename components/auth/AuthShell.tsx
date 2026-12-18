import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { ShowcasePanel } from "./ShowcasePanel";

export const BRAND = {
  name: "Tensorafrica",
  email: "hello@tensorafrica.com",
  socials: [
    { label: "Twitter", href: "https://twitter.com/" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
    { label: "Instagram", href: "https://instagram.com/" },
  ],
};

function Rings() {
  return (
    <svg
      className="pointer-events-none absolute left-0 top-0 h-[640px] w-[460px] text-slate-200/70"
      viewBox="0 0 460 640"
      fill="none"
      aria-hidden
    >
      {[110, 150, 200, 255, 320, 400].map((r) => (
        <circle key={r} cx="45" cy="45" r={r} stroke="currentColor" />
      ))}
    </svg>
  );
}

export function AuthShell({
  children,
  align = "center",
}: {
  children: ReactNode;
  align?: "center" | "top";
}) {
  return (
    <div className="min-h-screen bg-white text-[#0B2A7B] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative flex min-h-screen flex-col overflow-hidden">
        <Rings />
        <header className="relative z-10 px-8 pt-6">
          <Link href="/" aria-label={`${BRAND.name} home`} className="inline-flex">
            <Logo />
          </Link>
        </header>

        <main
          className={`relative z-10 mx-auto flex w-full max-w-[580px] flex-1 flex-col px-8 pb-10 ${
            align === "center" ? "justify-center" : "pt-10"
          }`}
        >
          <div className="mx-auto w-full max-w-[476px] lg:mx-0 lg:ml-[min(8vw,0px)]">
            {children}
          </div>
        </main>

        <footer className="relative z-10 mx-8 mb-4 text-sm text-slate-600">
          <div className="space-y-3 border-t border-slate-200 py-5 text-center">
            <a
              href={`mailto:${BRAND.email}`}
              className="inline-flex items-center gap-2"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              {BRAND.email}
            </a>
            <div className="flex items-center justify-center gap-5">
              {BRAND.socials.map((s) => (
                <a key={s.label} href={s.href} className="hover:text-[#1F7BF2]">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <span>© {new Date().getFullYear()} {BRAND.name}</span>
            <span className="flex gap-6">
              <Link href="/terms">Terms</Link>
              <Link href="/privacy">Privacy</Link>
            </span>
          </div>
        </footer>
      </div>

      <aside className="hidden p-5 lg:block">
        <ShowcasePanel />
      </aside>
    </div>
  );
}