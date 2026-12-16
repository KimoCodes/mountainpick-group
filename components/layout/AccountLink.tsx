"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Header account entry. Fetches the session after mount so public pages stay
 * static: signed out → "Sign in", signed in → "Dashboard".
 * `overlay` switches to light text for the transparent home-page header.
 */
export function AccountLink({ overlay = false }: { overlay?: boolean }) {
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  const tone = overlay ? "text-ivory/90 hover:text-gold" : "text-navy/80 hover:text-forest";

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/get-session", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        setState(data?.user ? "in" : "out");
      })
      .catch(() => {
        if (!cancelled) setState("out");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "loading") return <span aria-hidden="true" className="inline-block h-4 w-14" />;

  return state === "in" ? (
    <Link
      href="/dashboard"
      className={`whitespace-nowrap font-medium transition-colors ${tone}`}
    >
      Dashboard
    </Link>
  ) : (
    <Link
      href="/login"
      className={`whitespace-nowrap font-medium transition-colors ${tone}`}
    >
      Sign in
    </Link>
  );
}
