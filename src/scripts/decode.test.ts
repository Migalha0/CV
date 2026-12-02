import { describe, expect, it } from "vitest";
import { decodeFrame, randomGlyph } from "./decode";

const isGlyph = (char: string) => !/[a-z ]/i.test(char);

describe("decodeFrame", () => {
  it("starts as the old text and ends as the new one", () => {
    expect(decodeFrame("new text", "old text", 0, 3)).toBe("old text");
    expect(decodeFrame("new text", "old text", 1, 3)).toBe("new text");
  });

  it("shows new text behind the front, glyphs on it and old text ahead", () => {
    // 8 chars + band 2: halfway puts the front at 5, glyphs at 3-4
    const frame = decodeFrame("abcdefgh", "ABCDEFGH", 0.5, 2);
    expect(frame.slice(0, 3)).toBe("abc");
    expect([...frame.slice(3, 5)].every(isGlyph)).toBe(true);
    expect(frame.slice(5)).toBe("FGH");
  });

  it("keeps spaces inside the glyph band", () => {
    expect(decodeFrame("a b", "x y", 0.5, 3)[1]).toBe(" ");
  });

  it("decodes from pure glyphs when there's no old text", () => {
    const frame = decodeFrame("Who am I", null, 0);
    expect(frame).toHaveLength(8);
    expect(frame[3]).toBe(" ");
    expect([...frame.replace(/ /g, "")].every(isGlyph)).toBe(true);
    expect(decodeFrame("Who am I", null, 1)).toBe("Who am I");
  });

  it("handles texts of different lengths", () => {
    expect(decodeFrame("Pessoal", "Personal", 1, 4)).toBe("Pessoal");
    expect(decodeFrame("Pessoal", "Personal", 0, 4)).toBe("Personal");
  });
});

describe("randomGlyph", () => {
  it("never repeats the glyph it's told to avoid", () => {
    for (let i = 0; i < 50; i++) expect(randomGlyph("§")).not.toBe("§");
  });
});

describe("decodeFrame with jitter and glyph sets", () => {
  const jitter = [2, -2, 1.5, -1, 0, 2, -2, 1];

  it("still starts as the old text and ends as the new one", () => {
    expect(decodeFrame("new text", "old text", 0, 3, { jitter })).toBe(
      "old text",
    );
    expect(decodeFrame("new text", "old text", 1, 3, { jitter })).toBe(
      "new text",
    );
  });

  it("resolves characters out of order around the front", () => {
    // Front at 4: char 0 (+2) is resolved, char 1 (-2) isn't yet
    const frame = decodeFrame("abcdefgh", "ABCDEFGH", 0.5, 0, {
      jitter: [0, -4, 0, 0, 0, 0, 0, 0, 0],
    });
    expect(frame[0]).toBe("a");
    expect(frame[1]).toBe("B");
  });

  it("scrambles with the glyph set it's given", () => {
    const glyphs = [..."░▒▓"];
    const frame = decodeFrame("abcdef", null, 0, 0, { glyphs });
    expect([...frame].every((char) => glyphs.includes(char))).toBe(true);
  });
});
