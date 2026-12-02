import { describe, expect, it } from "vitest";
import { extractTags, hasTag, mergeTags } from "./parse_tags";

describe("extractTags", () => {
  it("pulls #tags out of the description and tidies the text", () => {
    expect(extractTags("A pond simulation #webgl #AI on the GPU")).toEqual({
      text: "A pond simulation on the GPU",
      tags: ["webgl", "AI"],
    });
  });

  it("leaves # inside words alone", () => {
    expect(extractTags("Written in C# and F#")).toEqual({
      text: "Written in C# and F#",
      tags: [],
    });
  });
});

describe("hasTag", () => {
  it("matches ignoring case", () => {
    expect(hasTag(["webgl", "ai"], "AI")).toBe(true);
    expect(hasTag(["webgl"], "AI")).toBe(false);
  });
});

describe("mergeTags", () => {
  it("keeps the first spelling of each tag, in order", () => {
    expect(mergeTags(["AI", "webgl"], ["simulation", "WebGL", "ai"])).toEqual([
      "AI",
      "webgl",
      "simulation",
    ]);
  });
});
