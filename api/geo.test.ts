import { describe, expect, it } from "vitest";
import { countryFrom, GET } from "./geo";

const headers = (init: Record<string, string>) => new Headers(init);

describe("countryFrom", () => {
  it("prefers Cloudflare's header, which sees the visitor's real IP", () => {
    expect(
      countryFrom(
        headers({ "cf-ipcountry": "BR", "x-vercel-ip-country": "US" }),
      ),
    ).toBe("BR");
  });

  it("falls back to Vercel's header", () => {
    expect(countryFrom(headers({ "x-vercel-ip-country": "PT" }))).toBe("PT");
    expect(
      countryFrom(
        headers({ "cf-ipcountry": "XX", "x-vercel-ip-country": "DE" }),
      ),
    ).toBe("DE");
  });

  it("ignores unknown, Tor and malformed values", () => {
    expect(countryFrom(headers({ "cf-ipcountry": "XX" }))).toBeNull();
    expect(countryFrom(headers({ "cf-ipcountry": "T1" }))).toBeNull();
    expect(countryFrom(headers({ "cf-ipcountry": "BRA" }))).toBeNull();
    expect(countryFrom(headers({}))).toBeNull();
  });

  it("accepts lowercase codes", () => {
    expect(countryFrom(headers({ "cf-ipcountry": "br" }))).toBe("BR");
  });
});

describe("GET /api/geo", () => {
  it("answers with the country and is never cached for others", async () => {
    const response = GET(
      new Request("https://example.com/api/geo", {
        headers: { "cf-ipcountry": "FI" },
      }),
    );
    expect(await response.json()).toEqual({ country: "FI" });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });
});
