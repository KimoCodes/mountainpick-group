import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { governancePrinciples } from "@/lib/content";

export const metadata = pageMetadata({
  title: "Governance",
  description: "The governance philosophy Mountainpick Africa intends to apply to the group and its future enterprises.",
  path: "/governance",
});

export default function GovernancePage() {
  return (
    <>
      <PageHeader
        title="Governance"
        lead="Good governance is treated as a foundation of the group, not an afterthought."
      />
      <Section>
        <p className="mb-12 max-w-2xl leading-relaxed text-navy/75">
          The principles below describe the governance philosophy Mountainpick Africa intends to apply. Specific
          structures, including any board or committees, will be published once they are formally established and
          confirmed.
        </p>
        <dl className="grid gap-x-14 gap-y-10 md:grid-cols-2">
          {governancePrinciples.map((g) => (
            <div key={g.title} className="border-t border-navy/20 pt-5">
              <dt className="font-heading text-xl font-semibold">{g.title}</dt>
              <dd className="mt-2 max-w-md leading-relaxed text-navy/80">{g.text}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <ClosingCta />
    </>
  );
}
