"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { useIntroReveal } from "@/components/intro/HomeIntro";

const EXPLORE_SOFTWARE = "/buy-sell?category=Software%20and%20programs";

export function Hero() {
  const reveal = useIntroReveal();
  const rise = (delay: number) => ({
    "--d": `${delay}ms`,
  } as CSSProperties);

  return (
    <section
      aria-labelledby="hero-heading"
      className={`relative isolate overflow-hidden bg-navy-900 text-ivory${reveal ? " reveal" : ""}`}
    >
      <div aria-hidden="true" className="hero-parallax absolute inset-0">
        <Image
          src="/images/technologPhoto2.jpeg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={`object-cover object-center${reveal ? " hero-photo" : ""}`}
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-navy-900 via-navy-900/55 to-navy-900"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-navy-900/45" />

      <Container className="relative flex flex-col items-center pb-28 pt-28 text-center sm:pb-32 sm:pt-36 lg:pb-40 lg:pt-48">
        <p
          className="hero-rise text-xs font-semibold uppercase tracking-[0.28em] text-gold sm:text-sm"
          style={rise(150)}
        >
          Software marketplace
        </p>
        <h1
          id="hero-heading"
          className="hero-rise mt-6 max-w-4xl text-[clamp(2.35rem,6vw,4.75rem)] font-bold leading-[1.05] tracking-tight"
          style={rise(280)}
        >
          Build, sell and collaborate on software
        </h1>
        <p
          className="hero-rise mt-7 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg"
          style={rise(480)}
        >
          Tensorafrica brings developers, buyers and projects together. Publish your
          software, find tools to buy, or join a team and build with others.
        </p>
        <div className="hero-rise mt-10 flex flex-wrap items-center justify-center gap-4" style={rise(640)}>
          <ButtonLink href={EXPLORE_SOFTWARE} variant="gold" className="rounded-full px-8">
            Explore software
          </ButtonLink>
          <ButtonLink href="/signup" variant="outline-light" className="rounded-full px-8">
            Join as a developer
          </ButtonLink>
        </div>
        <p className="hero-rise mt-6 text-sm text-ivory/70" style={rise(780)}>
          Need something built for you?{" "}
          <Link
            href="/start-a-project"
            className="font-medium text-gold underline-offset-4 transition-colors hover:text-ivory hover:underline"
          >
            Start a project
            <ArrowRight aria-hidden="true" className="ml-1 inline h-3.5 w-3.5" />
          </Link>
        </p>
      </Container>
    </section>
  );
}
