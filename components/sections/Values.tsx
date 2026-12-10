import { Section, SectionHeading } from "@/components/ui/Section";
import { values } from "@/lib/content";

export function Values() {
  return (
    <Section labelledBy="values-heading">
      <SectionHeading id="values-heading">Our Values</SectionHeading>
      <dl className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {values.map((v) => (
          <div key={v.title} className="border-t border-navy/20 pt-5">
            <dt className="font-heading text-xl font-semibold">{v.title}</dt>
            <dd className="mt-2 leading-relaxed text-navy/80">{v.text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
