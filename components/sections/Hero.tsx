"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Code2, Tag, Users } from "lucide-react";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { useIntroReveal } from "@/components/intro/HomeIntro";

const EXPLORE_SOFTWARE = "/buy-sell?category=Software%20and%20programs";
const ROTATING_WORDS = ["Create", "Sell", "Collaborate", "Grow"];

const PLATFORM_CARDS = [
  {
    icon: Code2,
    label: "Custom software",
    title: "Create",
    text: "Turn an idea into working software with a clear scope, proposal and milestones.",
    href: "/start-a-project",
    action: "Start a project",
  },
  {
    icon: Tag,
    label: "Software marketplace",
    title: "Sell",
    text: "Submit your software for review and make it available to buyers on the marketplace.",
    href: "/sell",
    action: "Submit software",
  },
  {
    icon: Users,
    label: "Developer collaboration",
    title: "Collaborate",
    text: "Find open projects, agree the terms and build alongside other developers.",
    href: "/collaboration",
    action: "Explore projects",
  },
] as const;

export function Hero() {
  const reveal = useIntroReveal();
  const [backgroundIndex, setBackgroundIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [typedWord, setTypedWord] = useState("");
  const [deleting, setDeleting] = useState(false);
  const rise = (delay: number) => ({ "--d": `${delay}ms` } as CSSProperties);

  useEffect(() => {
    const timer = window.setTimeout(() => setBackgroundIndex(1), 2400);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const target = ROTATING_WORDS[wordIndex];
    if (!deleting && typedWord === target) {
      const hold = window.setTimeout(() => setDeleting(true), 1300);
      return () => window.clearTimeout(hold);
    }
    if (deleting && typedWord.length === 0) {
      const next = window.setTimeout(() => {
        setDeleting(false);
        setWordIndex((current) => (current + 1) % ROTATING_WORDS.length);
      }, 180);
      return () => window.clearTimeout(next);
    }
    const timer = window.setInterval(() => {
      setTypedWord((current) =>
        deleting
          ? current.slice(0, -1)
          : target.slice(0, Math.min(current.length + 1, target.length)),
      );
    }, deleting ? 65 : 110);
    return () => window.clearInterval(timer);
  }, [deleting, typedWord, wordIndex]);

  return (
    <section
      aria-labelledby="hero-heading"
      className={`relative isolate min-h-[1080px] overflow-hidden bg-navy-900 text-ivory${reveal ? " reveal" : ""}`}
    >
      <div aria-hidden="true" className="hero-parallax absolute inset-0">
        <Image
          src="/images/technologPhoto2.jpeg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={`object-cover object-center transition-opacity duration-1000 ${
            backgroundIndex === 0 ? "opacity-100" : "opacity-0"
          }${reveal ? " hero-photo" : ""}`}
        />
        <Image
          src="/images/technologyPhoto1.jpeg"
          alt=""
          fill
          sizes="100vw"
          className={`object-cover object-center transition-opacity duration-1000 ${
            backgroundIndex === 1 ? "opacity-100" : "opacity-0"
          }${reveal ? " hero-photo" : ""}`}
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-navy-900/35 via-navy-900/55 to-navy-900/85"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-navy-900/25" />

      <Container className="relative flex flex-col items-center pb-16 pt-28 text-center sm:pt-36 lg:pt-44">
        <h1
          id="hero-heading"
          className="hero-rise mt-5 max-w-5xl text-[clamp(2.35rem,5.2vw,4.75rem)] font-bold leading-[1.05] tracking-tight"
          style={rise(280)}
        >
          Build, sell and collaborate on software
        </h1>
        <div
          aria-live="polite"
          className="hero-rise mt-4 min-h-[1.2em] text-[clamp(2.1rem,4.8vw,4.25rem)] font-bold leading-none text-white"
          style={rise(390)}
        >
          {typedWord}
          <span aria-hidden="true" className="ml-1 inline-block h-[0.8em] w-[2px] animate-pulse bg-gold" />
        </div>
        <p
          className="hero-rise mx-auto mt-6 max-w-3xl text-base leading-relaxed text-ivory/85 sm:text-lg"
          style={rise(480)}
        >
          Tensorafrica brings developers, buyers and projects together. Publish your
          software, find tools to buy, or join a team and build with others.
        </p>
        <div className="hero-rise mt-8" style={rise(640)}>
          <ButtonLink href={EXPLORE_SOFTWARE} variant="gold" className="rounded-full px-8">
            Explore software
          </ButtonLink>
        </div>

        <div className="mt-14 grid w-full max-w-5xl gap-5 md:grid-cols-3 lg:mt-16">
          {PLATFORM_CARDS.map(({ icon: Icon, label, title, text, href, action }, index) => (
            <Link
              key={title}
              href={href}
              className="hero-glass-card group rounded-[14px] border border-white/25 bg-white/[0.08] px-6 py-7 text-left shadow-[0_18px_50px_rgba(0,0,0,.18)] backdrop-blur-sm transition-colors hover:border-white/45 hover:bg-white/[0.12]"
              style={{ animationDelay: `${index * 0.55}s` }}
            >
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-gold"
              >
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                {label}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{text}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                {action}
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
