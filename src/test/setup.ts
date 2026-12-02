import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no matchMedia. Report reduced motion, so tab switches and
// decoding text settle at once instead of animating
vi.stubGlobal(
  "matchMedia",
  (query: string) =>
    ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList,
);

// No network in tests: each test that needs a response stubs fetch itself
const noNetwork = () => Promise.reject(new Error("fetch not stubbed"));
vi.stubGlobal("fetch", vi.fn(noNetwork));

afterEach(() => {
  cleanup();
  vi.mocked(fetch).mockReset().mockImplementation(noNetwork);
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = "";
});
