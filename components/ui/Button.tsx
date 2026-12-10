import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "gold" | "outline-light" | "navy";

const styles: Record<Variant, string> = {
  gold: "bg-gold text-navy hover:bg-[#dcc799]",
  "outline-light": "border border-ivory/50 text-ivory hover:border-gold hover:text-gold",
  navy: "bg-navy text-ivory hover:bg-navy-700",
};

export function ButtonLink({ href, variant = "gold", children }: { href: string; variant?: Variant; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center px-7 text-[0.95rem] font-medium transition-colors duration-200 ${styles[variant]}`}
    >
      {children}
    </Link>
  );
}
