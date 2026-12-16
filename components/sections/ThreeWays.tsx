import Link from "next/link";
import { ArrowRight, Code2, Tag, Users } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/ui/Reveal";

const WAYS = [
  {
    icon: Code2,
    title: "Create",
    text: "Turn an idea into working software. Start a project with our team, or build your own product and publish it here.",
    link: "Start a project",
    href: "/start-a-project",
  },
  {
    icon: Tag,
    title: "Sell",
    text: "List the software you have built, set your price and reach buyers on the marketplace.",
    link: "Sell software",
    href: "/sell",
  },
  {
    icon: Users,
    title: "Collaborate",
    text: "Find open projects, pick a role you fit and agree the terms before you build together.",
    link: "Open collaboration board",
    href: "/collaboration",
  },
] as const;

/** The three ways to use the platform — layered over the bottom of the hero. */
export function ThreeWays() {
  return (
    <section aria-labelledby="ways-heading" className="relative z-10 -mt-20 sm:-mt-24 lg:-mt-28">
      <Container>
        <h2 id="ways-heading" className="sr-only">
          Create, sell and collaborate
        </h2>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WAYS.map((way, i) => {
            const Icon = way.icon;
            return (
              <li key={way.title} className={i === 1 ? "lg:-mt-8" : undefined}>
                <Reveal delay={i * 110} className="h-full">
                  <article className="home-card flex h-full flex-col rounded-[14px] border border-navy/10 bg-white p-7 shadow-[0_24px_60px_-32px_rgba(15,34,48,0.45)]">
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-forest/10 text-forest"
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.8} />
                    </span>
                    <h3 className="mt-5 text-2xl font-bold tracking-tight text-navy">{way.title}</h3>
                    <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-navy/75">{way.text}</p>
                    <Link
                      href={way.href}
                      className="group mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-forest transition-colors hover:text-navy"
                    >
                      {way.link}
                      <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
