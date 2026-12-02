import { useEffect, useState } from "react";
import { randomGlyph } from "../scripts/decode";
import { prefersReducedMotion } from "../scripts/env";

// How long a glyph rests, and the flicker that decodes the next one
const HOLD_MS = 4000;
const FLICKER_STEPS = 7;
const FLICKER_MS = 55;

// Rests on a glyph, then flickers through a few random ones and lands on a
// new one, like a terminal decoding. Reduced motion keeps a single glyph
function useScrambleGlyph() {
  const [glyph, setGlyph] = useState(() => randomGlyph());

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let timer = 0;
    const flicker = (step: number) => {
      // The last step is the glyph that stays; each step differs from the one before
      setGlyph((current) => randomGlyph(current));
      timer = window.setTimeout(
        step < FLICKER_STEPS ? () => flicker(step + 1) : () => flicker(1),
        step < FLICKER_STEPS ? FLICKER_MS : HOLD_MS,
      );
    };
    timer = window.setTimeout(() => flicker(1), HOLD_MS);

    return () => window.clearTimeout(timer);
  }, []);

  return glyph;
}

// GMB monogram: a 2x2 grid of letters, the last cell a decoding glyph.
// Decorative, since the name is right beside it in the h1
export default function Logo() {
  const glyph = useScrambleGlyph();
  const cell = "flex items-center justify-center";

  return (
    <div
      aria-hidden="true"
      className="
        grid grid-cols-2 grid-rows-2 shrink-0 size-20 p-1
        bg-brand-yellow text-brand-grey border-2 border-ink shadow-hard-sm
        font-black text-3xl leading-none select-none
      "
    >
      <span className={cell}>G</span>
      <span className={cell}>M</span>
      <span className={cell}>B</span>
      <span className={`${cell} font-mono font-bold`}>{glyph}</span>
    </div>
  );
}
