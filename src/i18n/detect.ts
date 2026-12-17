import { DEFAULT_LOCALE, LOCALES, type Locale, isLocale } from "./locales";

/**
 * Locale detection, kept pure (no Next.js imports) so it runs in the proxy
 * and in tests alike.
 *
 * Order of precedence:
 *   1. A locale the visitor chose by hand (cookie): ALWAYS wins.
 *   2. The visitor's country, when it maps to a specific (non-default) locale.
 *   3. Accept-Language, when it names a supported locale.
 *   4. English.
 *
 * Step 3 before the English fallback means a German speaker in Dubai still gets
 * German, while a visitor from Hong Kong gets Traditional Chinese even when the
 * browser is set to English (the buyer's market matters more than their UI).
 */

/** Country headers set by common hosts/CDNs, first match wins. */
export const COUNTRY_HEADERS = [
  "x-vercel-ip-country",
  "cf-ipcountry",
  "cloudfront-viewer-country",
  "x-nf-country", // Netlify (when configured)
  "x-country-code",
  "x-geo-country",
] as const;

const COUNTRY_MAP: Record<string, Locale> = Object.fromEntries(
  LOCALES.flatMap((l) => l.countries.map((c) => [c, l.code as Locale])),
);

export function countryToLocale(country: string | null | undefined): Locale | null {
  if (!country) return null;
  const cc = country.trim().toUpperCase();
  if (cc.length !== 2 || cc === "XX" || cc === "T1") return null; // unknown / Tor
  return COUNTRY_MAP[cc] ?? null;
}

/**
 * Parses Accept-Language and returns the best supported locale.
 * Handles script and region subtags for Chinese:
 *   zh-Hant-HK, zh-HK, zh-MO          -> zh-HK
 *   zh-Hant, zh-Hant-TW, zh-TW        -> zh-TW
 *   zh, zh-Hans, zh-CN, zh-SG         -> zh-CN
 */
export function acceptLanguageToLocale(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag: tag.trim().toLowerCase(), q: q ? Number(q.split("=")[1]) || 0 : 1, i };
    })
    .filter((x) => x.tag && x.tag !== "*" && x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);

  for (const { tag } of ranked) {
    const match = matchTag(tag);
    if (match) return match;
  }
  return null;
}

function matchTag(tag: string): Locale | null {
  const parts = tag.split("-");
  const lang = parts[0];
  if (lang === "zh") {
    if (parts.includes("hk") || parts.includes("mo")) return "zh-HK";
    if (parts.includes("tw") || parts.includes("hant")) return "zh-TW";
    return "zh-CN";
  }
  // Exact code first (case-insensitive), then the base language.
  const exact = LOCALES.find((l) => l.code.toLowerCase() === tag);
  if (exact) return exact.code as Locale;
  const base = LOCALES.find((l) => l.code.toLowerCase() === lang);
  return base ? (base.code as Locale) : null;
}

export function countryFromHeaders(get: (name: string) => string | null): string | null {
  for (const h of COUNTRY_HEADERS) {
    const v = get(h);
    if (v) return v;
  }
  return null;
}

export function detectLocale(input: {
  cookie?: string | null;
  country?: string | null;
  acceptLanguage?: string | null;
}): { locale: Locale; source: "cookie" | "country" | "accept-language" | "default" } {
  if (isLocale(input.cookie)) return { locale: input.cookie, source: "cookie" };

  const byCountry = countryToLocale(input.country);
  if (byCountry && byCountry !== DEFAULT_LOCALE) return { locale: byCountry, source: "country" };

  const byLanguage = acceptLanguageToLocale(input.acceptLanguage);
  if (byLanguage) return { locale: byLanguage, source: "accept-language" };

  return { locale: byCountry ?? DEFAULT_LOCALE, source: byCountry ? "country" : "default" };
}

/**
 * Crawlers are never redirected (they get the x-default English page served
 * in place), so every locale URL is discovered through hreflang instead.
 */
const BOT_RE =
  /bot|crawl|spider|slurp|bingpreview|mediapartners|facebookexternalhit|embedly|quora link preview|whatsapp|telegrambot|discordbot|preview|lighthouse|pagespeed|headlesschrome\/.*lighthouse|baiduspider|yandex|sogou|petalbot|naver|yeti|seznam|applebot|duckduck/i;

export const isBot = (ua: string | null | undefined) => !!ua && BOT_RE.test(ua);
