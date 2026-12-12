import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { FounderPortrait } from "@/components/ui/FounderPortrait";

export function Hero() {
  return (
    <section className="bg-navy text-ivory" aria-labelledby="hero-heading">
      <Container className="grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.3fr_1fr] lg:gap-20 lg:py-28">
        <div className="hero-in">
          <p className="mb-6 text-xs font-medium uppercase tracking-[0.22em] text-gold">An Independent Holding Group</p>
          <h1 id="hero-heading" className="text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
            Building Businesses.
            <br />
            Creating Lasting Value.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ivory/80">
            Mountainpick Africa is an independent holding company being established with a long-term vision of
            creating, owning and developing businesses across promising industries.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <ButtonLink href="/about" variant="gold">Discover Mountainpick Africa</ButtonLink>
            <ButtonLink href="/founder" variant="outline-light">Meet the Founder</ButtonLink>
            <ButtonLink href="/contact" variant="outline-light">Get in Touch</ButtonLink>
          </div>
        </div>
        <div className="hero-in hero-in-delay">
          <FounderPortrait />
        </div>
      </Container>
    </section>
  );
}
