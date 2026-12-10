import type { ReactNode } from "react";
import { Container } from "@/components/layout/Container";

type Tone = "ivory" | "sand" | "navy" | "forest";

const tones: Record<Tone, string> = {
  ivory: "bg-ivory text-navy on-light",
  sand: "bg-ivory-200 text-navy on-light",
  navy: "bg-navy text-ivory",
  forest: "bg-forest text-ivory",
};

export function Section({
  tone = "ivory",
  labelledBy,
  children,
}: {
  tone?: Tone;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy} className={`${tones[tone]} py-20 sm:py-24 lg:py-28`}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({
  id,
  children,
  lead,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  lead?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <h2 id={id} className="text-3xl font-semibold leading-tight sm:text-4xl">{children}</h2>
      {lead ? <p className="mt-5 text-lg leading-relaxed opacity-80">{lead}</p> : null}
    </div>
  );
}
