import { useEffect, useState } from "react";
import { readStored, writeStored } from "./env";

const CACHE_KEY = "visitor-country";
const TIMEOUT_MS = 3000;

// A country /api/geo already gave this visit, if any
const cachedCountry = () => readStored(CACHE_KEY, "session");

let request: Promise<string | null> | null = null;

// The visitor's country from their IP, as tagged at the edge (see
// api/geo.ts), asked once per page load: the saved answer is only a first
// guess, since the IP can change within a visit (a VPN switched on, a
// phone leaving Wi-Fi) and sessionStorage outlives reloads. Null when it
// can't be told: offline, blocked, unknown IP, or `vite dev`, where the
// endpoint doesn't exist
export function fetchCountry(): Promise<string | null> {
  request ??= fetch("/api/geo", { signal: AbortSignal.timeout(TIMEOUT_MS) })
    .then((response) => (response.ok ? response.json() : null))
    .then((data: { country?: unknown } | null) => {
      const country = typeof data?.country === "string" ? data.country : null;
      writeStored(CACHE_KEY, country ?? "", "session");
      return country;
    })
    // Includes `vite dev`, which answers with index.html instead of JSON
    .catch(() => null);

  return request;
}

// Whether the visitor's IP is in Brazil. Starts from the last answer this
// tab got, so reloads don't flicker, then follows the fresh one. Anyone it
// can't place sees the page as everyone else does
export function useInBrazil() {
  const [inBrazil, setInBrazil] = useState(() => cachedCountry() === "BR");

  useEffect(() => {
    let cancelled = false;
    fetchCountry().then((country) => {
      if (!cancelled) setInBrazil(country === "BR");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return inBrazil;
}
