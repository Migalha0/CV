// The "decoding" look shared by the logo, section titles and language
// switches: text resolving left to right out of odd glyphs

// Each decode scrambles with one of these sets, so not every switch looks
// alike. Spread by code point, so each symbol is one entry
const GLYPH_SETS = [
  [..."♥§¶¤¿‡†∆Ωλ∞≈÷±µøþß☺☼♪♣♠♦※⌘∴@#%&?~^*¬«»"],
  [..."░▒▓█▀▄▌▐■□▪▫"],
  [..."0123456789ABCDEF"],
];

const pick = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)];

// A random glyph set, for one decode
export const randomGlyphSet = () => pick(GLYPH_SETS);

// A random glyph from `set`, different from `except` when one is given
export function randomGlyph(except?: string, set = GLYPH_SETS[0]) {
  let next = except;
  while (next === except) next = pick(set);
  return next as string;
}

// A random offset per character, up to `spread` characters either way, so
// letters settle a little out of order instead of behind a clean line
export function randomJitter(length: number, spread: number) {
  return Array.from({ length }, () => (Math.random() * 2 - 1) * spread);
}

interface FrameOptions {
  // Per-character offsets from randomJitter
  jitter?: number[];
  // Glyphs to scramble with
  glyphs?: string[];
}

// One frame of `from` turning into `to` as a front sweeps left to right
// (progress 0 to 1): `to` behind the front, a `band` of random glyphs riding
// it, `from` still ahead of it. A null `from` is all glyphs, re-rolled every
// frame. Spaces stay spaces in the glyphs, so words keep their shape.
// With jitter each character sees the front shifted by its own offset; the
// front travels that much further, so frames 0 and 1 are still exact
export function decodeFrame(
  to: string,
  from: string | null,
  progress: number,
  band = 0,
  { jitter, glyphs }: FrameOptions = {},
) {
  const length = Math.max(to.length, from?.length ?? 0);
  const spread = jitter ? Math.max(0, ...jitter.map(Math.abs)) : 0;
  const front = progress * (length + band + 2 * spread) - spread;
  let out = "";
  for (let i = 0; i < length; i++) {
    const own = front + (jitter?.[i] ?? 0);
    if (i < own - band) out += to[i] ?? "";
    else if (from !== null && i >= own) out += from[i] ?? "";
    else
      out +=
        to[i] === " " || from?.[i] === " "
          ? " "
          : randomGlyph(undefined, glyphs);
  }
  return out;
}
