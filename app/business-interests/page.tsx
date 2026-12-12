import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { interests, interestsDisclaimer } from "@/lib/content";

export const metadata = pageMetadata({
  title: "Business Interests",
  description: "The four strategic areas of interest Mountainpick Africa intends to explore.",
  path: "/business-interests",
});

export default function BusinessInterestsPage() {
  return (
    <>
      <PageHeader
        title="Business Interests"
        lead="Four areas where Mountainpick Africa sees long-term opportunity to establish and develop enterprises."
      />
      <Section>
        <p className="max-w-2xl border-l-2 border-gold pl-5 leading-relaxed text-navy/80">{interestsDisclaimer}</p>
        <div className="mt-14 space-y-16">
          {interests.map((i) => (
            <article key={i.title} className="grid gap-6 border-t border-navy/15 pt-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
              <div>
                <h2 className="text-2xl font-semibold sm:text-3xl">{i.title}</h2>
                <p className="mt-4 max-w-md leading-relaxed text-navy/80">{i.summary}</p>
              </div>
              <div>
                <h3 className="font-heading text-base font-semibold">Types of opportunity the group intends to explore</h3>
                <ul className="mt-4 space-y-3 text-navy/85">
                  {i.opportunities.map((o) => (
                    <li key={o} className="flex gap-3">
                      <span aria-hidden="true" className="mt-[0.7em] h-px w-4 shrink-0 bg-gold-600" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <ClosingCta />
    </>
  );
}
