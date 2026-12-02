import { afterEach, describe, expect, it, vi } from "vitest";
import { detectLang, STORAGE_KEY, tr } from "./language";

const browserLanguages = (languages: string[]) =>
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);

afterEach(() => vi.restoreAllMocks());

describe("detectLang", () => {
  it("uses the visitor's saved pick first", () => {
    localStorage.setItem(STORAGE_KEY, "pt");
    browserLanguages(["en-US"]);
    expect(detectLang()).toBe("pt");
  });

  it("takes the first supported browser language", () => {
    browserLanguages(["de-DE", "pt-BR", "en"]);
    expect(detectLang()).toBe("pt");
  });

  it("falls back to English", () => {
    browserLanguages(["de-DE", "fr"]);
    expect(detectLang()).toBe("en");
  });
});

describe("tr", () => {
  it("picks the language's text, and passes plain strings through", () => {
    expect(tr({ en: "Hello", pt: "Olá" }, "pt")).toBe("Olá");
    expect(tr("React", "pt")).toBe("React");
  });
});
