// Odd glyphs used by the logo's scramble and the decoding headings.
// Spread by code point, so each symbol is one entry
export const GLYPHS = [..."♥§¶¤¿‡†∆Ωλ∞≈÷±µøþß☺☼♪♣♠♦※⌘∴@#%&?~^*¬«»"];

// A random glyph, different from `except` when one is given
export function randomGlyph(except?: string) {
  let next = except;
  while (next === except) {
    next = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }
  return next as string;
}
