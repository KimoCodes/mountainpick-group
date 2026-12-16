import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "gold" | "outline-light" | "outline-dark" | "navy" | "gradient";

const styles: Record<Variant, string> = {
  gold: "bg-gold text-navy hover:bg-[#dcc799]",
  "outline-light": "border border-ivory/50 text-ivory hover:border-gold hover:text-gold",
  "outline-dark": "border border-navy/25 text-navy hover:border-forest hover:bg-forest hover:text-ivory",
  navy: "bg-navy text-ivory hover:bg-navy-700",
  gradient: "bg-gradient-to-r from-navy to-forest text-ivory hover:from-navy-700 hover:to-forest",
};

export function ButtonLink({
  href,
  variant = "gold",
  children,
  className = "",
}: {
  href: string;
  variant?: Variant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center px-7 text-[0.95rem] font-medium transition-colors duration-200 ${styles[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
