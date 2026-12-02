import { useEffect, useState } from "react";
import { decodeFrame, randomGlyphSet, randomJitter } from "../scripts/decode";
import { prefersReducedMotion } from "../scripts/env";
import { usePanelReady } from "./panelReady";

// Tweakables -------------------------------------------------------------

// Typical decode time; each run is up to DURATION_SPREAD longer or shorter
const DURATION_MS = 450;
const DURATION_SPREAD = 0.2;
// Each run waits up to this long first, so titles revealed together don't
// resolve in lockstep
const MAX_DELAY_MS = 150;
// How far, in characters, a letter can settle ahead of or behind the front
const JITTER = 2;

// ------------------------------------------------------------------------

// Reveals `text` left to right out of random glyphs, on mount and whenever
// the text changes (e.g. a language switch). Inside a panel the tab wave is
// still sweeping in, it holds the scramble until the wave has finished.
// Reduced motion skips it
export default function useDecodedText(text: string) {
  const ready = usePanelReady();
  const [display, setDisplay] = useState(() =>
    prefersReducedMotion() ? text : decodeFrame(text, null, 0),
  );

  useEffect(() => {
    let frame = 0;

    if (prefersReducedMotion()) {
      frame = requestAnimationFrame(() => setDisplay(text));
      return () => cancelAnimationFrame(frame);
    }

    if (!ready) {
      frame = requestAnimationFrame(() =>
        setDisplay(decodeFrame(text, null, 0)),
      );
      return () => cancelAnimationFrame(frame);
    }

    const start = performance.now() + Math.random() * MAX_DELAY_MS;
    const duration =
      DURATION_MS * (1 + (Math.random() * 2 - 1) * DURATION_SPREAD);
    const options = {
      jitter: randomJitter(text.length, JITTER),
      glyphs: randomGlyphSet(),
    };
    const tick = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      setDisplay(decodeFrame(text, null, progress, 0, options));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [text, ready]);

  return display;
}
