import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export function ClosingCta() {
  return (
    <Section tone="navy" labelledBy="closing-heading">
      <div className="max-w-3xl">
        <h2 id="closing-heading" className="text-3xl font-semibold leading-tight sm:text-5xl">
          The Foundation of Tomorrow Starts Today.
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/80">
          Mountainpick Africa is building the foundations for a new generation of businesses shaped by ambition,
          discipline and long-term thinking.
        </p>
        <div className="mt-10">
          <ButtonLink href="/contact" variant="gold">Contact Mountainpick Africa</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
