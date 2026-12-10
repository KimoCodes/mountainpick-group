type MarkProps = { className?: string };

/** Geometric M+P monogram: the M's right stroke is the P's stem. Uses currentColor. */
export function LogoMark({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 33V7l10.5 14L26 7v26M26 7h6a6.5 6.5 0 0 1 0 13h-6"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="miter"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark />
      <span className="font-heading text-lg font-semibold leading-none tracking-[0.04em]">
        Mountainpick <span className="font-normal opacity-75">Group</span>
      </span>
    </span>
  );
}
