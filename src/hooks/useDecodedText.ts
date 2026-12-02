import { useEffect, useState } from "react";
import { randomGlyph } from "../scripts/glyphs";
import { usePanelReady } from "./panelReady";

const DURATION_MS = 450;

// Every character past `revealed` becomes a random glyph; spaces stay spaces
// so the words keep their shape while they decode
function scramble(chars: string[], revealed: number) {
  return chars
    .map((char, index) =>
      index < revealed || char === " " ? char : randomGlyph(),
    )
    .join("");
}

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Reveals `text` left to right out of random glyphs, on mount and whenever
// the text changes (e.g. a language switch). Inside a panel the tab wave is
// still sweeping in, it holds the scramble until the wave has finished.
// Reduced motion skips it
export default function useDecodedText(text: string) {
  const ready = usePanelReady();
  const [display, setDisplay] = useState(() =>
    reducedMotion() ? text : scramble([...text], 0),
  );

  useEffect(() => {
    const chars = [...text];
    let frame = 0;

    if (reducedMotion()) {
      frame = requestAnimationFrame(() => setDisplay(text));
      return () => cancelAnimationFrame(frame);
    }

    if (!ready) {
      frame = requestAnimationFrame(() => setDisplay(scramble(chars, 0)));
      return () => cancelAnimationFrame(frame);
    }

    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      setDisplay(scramble(chars, Math.floor(progress * chars.length)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [text, ready]);

  return display;
}
