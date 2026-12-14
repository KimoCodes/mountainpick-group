"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { siteConfig } from "@/lib/site-config";

const WORD = "TENSORAFRICA";

/** Absolute timeline in ms from page load — matches the CSS letter delays. */
const COUNTER_MS = 1600;
const EXIT_AT = 2600; // hold ~1s after the counter finishes, then letters slide out
const LIFT_AT = 3050; // 450ms exit
const DONE_AT = 3500; // 400ms lift — panel fully off-screen

type Stage = "in" | "exit" | "lift";

/**
 * Near-black full-screen intro: 000–100 counter bottom left, brand label bottom
 * right, thin progress line along the bottom, TENSORAFRICA rising letter by
 * letter from masks, then the panel lifts to reveal the hero.
 *
 * Renders in SSR; visible only when the pre-paint script set `data-intro="play"`
 * (first visit, motion allowed). Hidden by CSS otherwise.
 */
export function IntroOverlay({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [stage, setStage] = useState<Stage>("in");

  // Without the pre-paint flag the overlay stays display:none (CSS) and this
  // effect does nothing — no timers, no counter.
  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") return;
    // performance.now() is time since page load, matching the CSS letter timeline.
    const timers: number[] = [];
    let frame = 0;

    const at = (target: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, Math.max(0, target - performance.now())));
    };
    const tick = () => {
      const progress = Math.min(1, performance.now() / COUNTER_MS);
      setCount(Math.round(progress * 100));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    at(EXIT_AT, () => setStage("exit"));
    at(LIFT_AT, () => setStage("lift"));
    at(DONE_AT, onDone);

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((id) => clearTimeout(id));
    };
  }, [onDone]);

  const className = [
    "intro fixed inset-0 z-[100] flex flex-col bg-[#0B0B0C] text-ivory",
    stage !== "in" ? "stage-exit" : "",
    stage === "lift" ? "stage-lift" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div aria-hidden="true" className={className}>
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="intro-word flex justify-center font-heading text-[clamp(1.1rem,5.9vw,5.5rem)] font-extrabold uppercase leading-none tracking-[-0.03em] text-ivory">
          {WORD.split("").map((letter, i) => (
            <span key={i} className="block overflow-hidden">
              <span className="intro-letter" style={{ "--d": `${300 + i * 40}ms` } as CSSProperties}>
                {letter}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-end justify-between px-5 pb-6 text-[11px] sm:px-8 sm:pb-7">
        <span className="font-medium tabular-nums tracking-[0.15em] text-ivory/60">
          {String(count).padStart(3, "0")}
        </span>
        <span className="uppercase tracking-[0.3em] text-ivory/60">{siteConfig.name}</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-ivory/10">
        <div className="h-full bg-gold" style={{ width: `${count}%` }} />
      </div>
    </div>
  );
}
