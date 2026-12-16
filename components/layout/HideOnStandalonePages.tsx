"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isChromeHidden } from "@/lib/chrome-routes";

/** Renders its children (e.g. the server-rendered <Footer />) except on standalone pages. */
export function HideOnStandalonePages({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isChromeHidden(pathname) ? null : <>{children}</>;
}