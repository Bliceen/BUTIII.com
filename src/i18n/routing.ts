import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, LOCALE_CODES, LOCALE_COOKIE } from "./locales";

export const routing = defineRouting({
  locales: LOCALE_CODES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
  // Detection is ours (src/proxy.ts): country -> Accept-Language, cookie wins.
  localeDetection: false,
  localeCookie: { name: LOCALE_COOKIE, maxAge: 60 * 60 * 24 * 365, sameSite: "lax" },
});
