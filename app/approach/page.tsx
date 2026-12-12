import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { approachSteps } from "@/lib/content";

export const metadata = pageMetadata({
  title: "Our Approach",
  description: "The enterprise development approach Mountainpick Africa intends to follow, from opportunity to growth.",
  path: "/approach",
});

export default function ApproachPage() {
  return (
    <>
      <PageHeader
        title="Our Approach"
        lead="How Mountainpick Africa intends to turn opportunities into well-run, well-governed enterprises."
      />
      <Section>
        <p className="mb-12 max-w-2xl leading-relaxed text-navy/75">
          This is the approach the group intends to follow. It describes how future enterprises are to be developed,
          not a record of completed work.
        </p>
        <ol className="max-w-3xl">
          {approachSteps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-navy/15 py-8 sm:grid-cols-[4.5rem_1fr]">
              <span aria-hidden="true" className="font-heading text-2xl font-semibold text-gold-600 sm:text-3xl">
                {i + 1}
              </span>
              <div>
                <h2 className="text-xl font-semibold sm:text-2xl">{s.title}</h2>
                <p className="mt-2 leading-relaxed text-navy/80">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <ClosingCta />
    </>
  );
}
