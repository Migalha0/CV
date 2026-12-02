// GET /api/geo -> { "country": "BR" } (ISO 3166-1 alpha-2, or null)
//
// The site is served by Vercel behind Cloudflare, and both already tag every
// request with the visitor's country, worked out from their IP at the edge.
// This only reads that tag back to the page: the IP itself is never stored,
// logged here or sent anywhere else.
//
// Cloudflare's header comes first: it sees the visitor's real IP. Vercel's is
// the fallback; behind the Cloudflare proxy it can reflect where Cloudflare's
// edge is rather than where the visitor is

// Cloudflare uses XX for "unknown" and T1 for Tor exit nodes
const NOT_A_COUNTRY = new Set(["XX", "T1"]);

export function countryFrom(headers: Headers): string | null {
  for (const name of ["cf-ipcountry", "x-vercel-ip-country"]) {
    const value = headers.get(name)?.trim().toUpperCase();
    if (value && /^[A-Z]{2}$/.test(value) && !NOT_A_COUNTRY.has(value)) {
      return value;
    }
  }
  return null;
}

export function GET(request: Request) {
  return Response.json(
    { country: countryFrom(request.headers) },
    {
      headers: {
        // Per visitor: never let a shared cache hand one visitor's country
        // to another
        "Cache-Control": "private, no-store",
        Vary: "CF-IPCountry, X-Vercel-IP-Country",
      },
    },
  );
}
