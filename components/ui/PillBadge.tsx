import type { ReactNode } from "react";

/** Outlined pill label with a dot, echoing the reference site's section badges. */
export function PillBadge({
  children,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const tones = {
    light: "border-navy/30 text-navy",
    dark: "border-ivory/45 text-ivory",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
      {children}
    </span>
  );
}
