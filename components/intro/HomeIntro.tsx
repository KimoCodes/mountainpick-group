"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { IntroOverlay } from "./IntroOverlay";

const IntroContext = createContext(false);

/**
 * True once the intro panel has lifted (and for every visit where the intro did
 * not run — SSR, repeat visits, reduced motion). The hero stays in its static,
 * fully visible state until then; `.reveal` then starts its entrance.
 */
export function useIntroReveal(): boolean {
  return useContext(IntroContext);
}

export function HomeIntro({ children }: { children: ReactNode }) {
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleDone = useCallback(() => {
    // Remove the flag so client-side navigations back to home never replay it.
    delete document.documentElement.dataset.intro;
    document.body.style.overflow = "";
    setReveal(true);
  }, []);

  return (
    <IntroContext.Provider value={reveal}>
      {children}
      <IntroOverlay onDone={handleDone} />
    </IntroContext.Provider>
  );
}
