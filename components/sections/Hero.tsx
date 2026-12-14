"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { FounderPortrait } from "@/components/ui/FounderPortrait";
import { useIntroReveal } from "@/components/intro/HomeIntro";

const WORD = "TENSORAFRICA";

export function Hero() {
  const reveal = useIntroReveal();

  return (
    <>
      <section
        aria-labelledby="hero-heading"
        className={`relative isolate overflow-hidden bg-navy text-ivory${reveal ? " reveal" : ""}`}
      >
        <Image
          src="/images/technologPhoto2.jpeg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={`object-cover object-center${reveal ? " hero-photo" : ""}`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-navy/70 via-navy/25 to-navy/80"
        />

        <Container className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between gap-12 py-8 sm:py-10 lg:min-h-[calc(100svh-5rem)]">
          <div
            aria-hidden="true"
            className="flex select-none justify-center font-heading text-[clamp(1.1rem,5.9vw,5.5rem)] font-extrabold leading-none tracking-[-0.03em] text-ivory"
          >
            {WORD.split("").map((letter, i) => (
              <span key={i} className="block overflow-hidden">
                <span className="hero-letter" style={{ "--d": `${i * 45}ms` } as CSSProperties}>
                  {letter}
                </span>
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
            <div className="max-w-xl hero-rise" style={{ "--d": "1000ms" } as CSSProperties}>
              <p className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-gold">
                An Independent Holding Group
              </p>
              <h1
                id="hero-heading"
                className="text-3xl font-semibold leading-[1.1] sm:text-4xl lg:text-[3.4rem] lg:leading-[1.08]"
              >
                Building Businesses.
                <br />
                Creating Lasting Value.
              </h1>
            </div>
            <div className="hero-rise" style={{ "--d": "1300ms" } as CSSProperties}>
              <ButtonLink href="/about" variant="gold">
                Discover Tensorafrica
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-navy text-ivory">
        <Container className="grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.3fr_1fr] lg:gap-20 lg:py-28">
          <div className="hero-in">
            <p className="max-w-xl text-lg leading-relaxed text-ivory/80">
              Tensorafrica is an independent holding company being established with a long-term vision of
              creating, owning and developing businesses across promising industries.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <ButtonLink href="/founder" variant="outline-light">Meet the Founder</ButtonLink>
              <ButtonLink href="/contact" variant="outline-light">Get in Touch</ButtonLink>
            </div>
          </div>
          <div className="hero-in hero-in-delay">
            <FounderPortrait />
          </div>
        </Container>
      </section>
    </>
  );
}
