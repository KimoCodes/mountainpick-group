import type { ReactNode } from "react";

/** Readable long-form column for narrative and legal pages. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-[44rem] space-y-5 text-[1.05rem] leading-[1.75] text-navy/85">{children}</div>;
}

export function ProseBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="pt-6 text-2xl font-semibold text-navy">{title}</h2>
      {children}
    </div>
  );
}
