type MarkProps = { className?: string };

/** Geometric T+A monogram: the T's stem meets the A's apex. Uses currentColor. */
export function LogoMark({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 7h32M20 7v14M8 33l12-12 12 12M13.5 27h13"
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
        Tensorafrica
      </span>
    </span>
  );
}
