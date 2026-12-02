// Small wrappers around browser features that can be missing or blocked

// The OS "reduce motion" setting; every animation checks it before starting
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Area = "local" | "session";
const area = (name: Area) => (name === "local" ? localStorage : sessionStorage);

// Storage throws when blocked (strict privacy modes, some embeds), so these
// treat that as "nothing saved" / "not saved" instead of crashing
export function readStored(key: string, from: Area = "local") {
  try {
    return area(from).getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string, to: Area = "local") {
  try {
    area(to).setItem(key, value);
  } catch {
    // Just won't persist
  }
}
