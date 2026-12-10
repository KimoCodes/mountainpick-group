import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui/Section";
import { interests, interestsDisclaimer } from "@/lib/content";

export function Interests() {
  return (
    <Section labelledBy="interests-heading">
      <SectionHeading id="interests-heading">Where We See Opportunity</SectionHeading>
      <ul className="mt-12 border-t border-navy/15">
        {interests.map((i) => (
          <li key={i.title} className="grid gap-3 border-b border-navy/15 py-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
            <h3 className="text-xl font-semibold sm:text-2xl">{i.title}</h3>
            <p className="max-w-lg leading-relaxed text-navy/80">{i.summary}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-2xl text-sm leading-relaxed text-navy/70">{interestsDisclaimer}</p>
      <p className="mt-4">
        <Link href="/business-interests" className="font-medium text-forest underline underline-offset-4 hover:text-navy">
          Explore business interests
        </Link>
      </p>
    </Section>
  );
}
