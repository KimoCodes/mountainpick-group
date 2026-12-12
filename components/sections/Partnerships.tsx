import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export function Partnerships() {
  return (
    <Section tone="sand" labelledBy="partners-heading">
      <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <h2 id="partners-heading" className="text-3xl font-semibold leading-tight sm:text-4xl">
            Building Meaningful Partnerships
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-navy/80">
            Mountainpick Africa welcomes relevant engagement with potential strategic partners, institutions,
            collaborators and business stakeholders who share its long-term outlook.
          </p>
        </div>
        <div>
          <ButtonLink href="/contact" variant="navy">Start a Conversation</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
