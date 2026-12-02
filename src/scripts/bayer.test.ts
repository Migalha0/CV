import { describe, expect, it } from "vitest";
import { bayer } from "./bayer";

describe("bayer", () => {
  it("gives each cell of the 8x8 tile its own threshold in [0, 1)", () => {
    const values = new Set<number>();
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) values.add(bayer(x, y) * 64);
    }
    expect([...values].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 64 }, (_, i) => i),
    );
  });

  it("repeats every 8 cells", () => {
    expect(bayer(3, 5)).toBe(bayer(11, 13));
  });
});
