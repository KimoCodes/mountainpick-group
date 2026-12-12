import { Section, SectionHeading } from "@/components/ui/Section";

const roles = [
  { title: "Group strategic direction", text: "Sets long-term priorities, selects industries of focus and allocates attention and capital." },
  { title: "Ownership oversight", text: "Exercises responsible ownership over every enterprise the group establishes." },
  { title: "Enterprise development", text: "Designs and establishes new businesses, and develops their operational foundations." },
  { title: "Governance", text: "Maintains accountability, risk awareness and consistent standards across the group." },
];

export function HoldingModel() {
  return (
    <Section tone="sand" labelledBy="model-heading">
      <SectionHeading
        id="model-heading"
        lead="Mountainpick Africa intends to operate as a parent organisation: setting direction and standards, while each future business runs with its own management and operational independence."
      >
        The Holding Company Model
      </SectionHeading>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <dl className="space-y-6">
          {roles.map((r) => (
            <div key={r.title} className="border-l-2 border-gold pl-5">
              <dt className="font-heading text-lg font-semibold">{r.title}</dt>
              <dd className="mt-1 leading-relaxed text-navy/80">{r.text}</dd>
            </div>
          ))}
        </dl>

        <figure aria-label="Diagram of the intended holding company structure">
          <div className="bg-navy p-6 text-center text-ivory sm:p-8">
            <p className="font-heading text-xl font-semibold">Mountainpick Africa</p>
            <p className="mt-1 text-sm text-ivory/70">Strategic direction, ownership oversight and governance</p>
          </div>
          <div aria-hidden="true" className="mx-auto h-8 w-px bg-navy/40" />
          <div className="grid gap-3 sm:grid-cols-3">
            {["Future enterprise", "Future enterprise", "Future enterprise"].map((label, idx) => (
              <div key={idx} className="border border-dashed border-navy/50 px-4 py-6 text-center">
                <p className="text-sm font-medium">{label}</p>
                <p className="mt-1 text-xs text-navy/75">Independently managed</p>
              </div>
            ))}
          </div>
          <figcaption className="mt-4 text-sm leading-relaxed text-navy/80">
            Illustrative only. Mountainpick Africa has not yet established any subsidiaries or operating companies.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
