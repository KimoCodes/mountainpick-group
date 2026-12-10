import { Section } from "@/components/ui/Section";
import { pillars } from "@/lib/content";

export function Philosophy() {
  return (
    <Section tone="forest" labelledBy="philosophy-heading">
      <h2 id="philosophy-heading" className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
        Create. Build. Govern. Grow.
      </h2>
      <ol className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p) => (
          <li key={p.word} className="border-t border-gold pt-6">
            <p className="font-heading text-3xl font-semibold sm:text-4xl">{p.word}</p>
            <p className="mt-4 text-[0.98rem] leading-relaxed text-ivory/85">{p.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
