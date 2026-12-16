import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PillBadge } from "@/components/ui/PillBadge";
import { Reveal } from "@/components/ui/Reveal";

const STEPS = [
  {
    title: "Create your account",
    text: "Sign up as a developer, buyer or client. It is free to join.",
    link: "Create an account",
    href: "/signup",
  },
  {
    title: "List or explore",
    text: "Publish your software for sale, or browse what other developers are offering.",
    link: "Browse software",
    href: "/buy-sell?category=Software%20and%20programs",
  },
  {
    title: "Work together",
    text: "Agree the terms, collaborate on open projects and complete the deal.",
    link: "See the collaboration board",
    href: "/collaboration",
  },
] as const;

/** Three plain steps from sign-up to building together. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="bg-ivory-200 py-24 text-navy on-light sm:py-28">
      <Container>
        <Reveal className="max-w-2xl">
          <PillBadge>How it works</PillBadge>
          <h2
            id="how-heading"
            className="mt-6 text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.15] tracking-tight"
          >
            Three steps to get going
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-navy/75">
            No complicated setup. Create an account, add or find software, and start working
            with other people on the platform.
          </p>
        </Reveal>

        <ol className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 120} className="h-full">
                <div className="home-card relative flex h-full flex-col rounded-[14px] border border-navy/10 bg-white p-7">
                  <span
                    aria-hidden="true"
                    className="font-heading text-5xl font-bold leading-none text-gold"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 text-xl font-bold tracking-tight text-navy">{step.title}</h3>
                  <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-navy/75">{step.text}</p>
                  <Link
                    href={step.href}
                    className="group mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-forest transition-colors hover:text-navy"
                  >
                    {step.link}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
