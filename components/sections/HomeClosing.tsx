import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { PillBadge } from "@/components/ui/PillBadge";
import { Reveal } from "@/components/ui/Reveal";

const EXPLORE_SOFTWARE = "/buy-sell?category=Software%20and%20programs";

/** Welcome-page closing: sign-up call to action. (`ClosingCta` stays as-is for the inner pages.) */
export function HomeClosing() {
  return (
    <section aria-labelledby="closing-heading" className="bg-navy py-24 text-ivory sm:py-28">
      <Container className="flex flex-col items-center text-center">
        <Reveal className="flex flex-col items-center">
          <PillBadge tone="dark">Get started</PillBadge>
          <h2
            id="closing-heading"
            className="mt-6 max-w-3xl text-[clamp(1.95rem,4vw,3rem)] font-bold leading-[1.12] tracking-tight"
          >
            Ready to build, sell or collaborate?
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/85">
            Create your free account to publish software, buy tools or join a project.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <ButtonLink href="/signup" variant="gold" className="rounded-full px-8">
              Create free account
            </ButtonLink>
            <ButtonLink href={EXPLORE_SOFTWARE} variant="outline-light" className="rounded-full px-8">
              Explore software
            </ButtonLink>
          </div>
          <p className="mt-6 text-sm text-ivory/70">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-gold underline-offset-4 transition-colors hover:text-ivory hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
