"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Fades content up once it scrolls into view. Content stays visible without JS. */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.classList.add("opacity-0", "translate-y-6");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.remove("opacity-0", "translate-y-6");
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`transition duration-700 ease-out ${className}`}>
      {children}
    </div>
  );
}