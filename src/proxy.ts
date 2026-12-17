import { NextResponse, type NextRequest } from "next/server";
import { countryFromHeaders, detectLocale, isBot } from "@/i18n/detect";
import { DEFAULT_LOCALE, LOCALE_CODES, LOCALE_COOKIE } from "@/i18n/locales";

/**
 * Edge locale routing.
 *
 * - /<locale>/...       : served as-is. A URL that names a locale is never
 *                         second-guessed (shared links must stay stable).
 * - / or /<path> (people): 307 to the detected locale. Manual choice (cookie)
 *                         always beats country and Accept-Language.
 * - / or /<path> (bots)  : rewritten (not redirected) to the English x-default,
 *                         so crawlers index a 200 and discover the other
 *                         locales through hreflang.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const first = pathname.split("/")[1] ?? "";
  // Locale segments are case-sensitive in our URLs; fix casing (zh-cn -> zh-CN).
  const canonical = LOCALE_CODES.find((c) => c.toLowerCase() === first.toLowerCase());
  if (canonical) {
    if (canonical !== first) {
      const url = request.nextUrl.clone();
      url.pathname = `/${canonical}${pathname.slice(first.length + 1)}`;
      return NextResponse.redirect(url, 308);
    }
    return NextResponse.next();
  }

  const rest = pathname === "/" ? "" : pathname;

  if (isBot(request.headers.get("user-agent"))) {
    const url = request.nextUrl.clone();
    url.pathname = `/${DEFAULT_LOCALE}${rest}`;
    return NextResponse.rewrite(url);
  }

  const { locale, source } = detectLocale({
    cookie: request.cookies.get(LOCALE_COOKIE)?.value,
    country: countryFromHeaders((h) => request.headers.get(h)),
    acceptLanguage: request.headers.get("accept-language"),
  });

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${rest}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  // Lets analytics tell detected from chosen locales; not a preference cookie.
  res.headers.set("x-butiii-locale-source", source);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // Skip Next internals, API routes, metadata files and anything with a file
  // extension (frames, fonts, images, sitemap.xml, robots.txt ...).
  matcher: ["/((?!_next|api|sequences|fonts|brand|.*\\..*).*)"],
};
