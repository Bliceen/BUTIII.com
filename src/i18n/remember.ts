import { LOCALE_COOKIE } from "./locales";

/** Persist a manual language choice for a year; the proxy ranks it above all detection. */
export function rememberLocale(code: string) {
  document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
}
