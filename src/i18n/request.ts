import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { DEFAULT_LOCALE, isLocale } from "./locales";
import en from "../../messages/en.json";

type Messages = Record<string, unknown>;

/** Deep-merge: any key a translation is missing falls back to English. */
function withFallback(base: Messages, over: Messages): Messages {
  const out: Messages = { ...base };
  for (const [k, v] of Object.entries(over)) {
    const b = base[k];
    out[k] =
      v && typeof v === "object" && !Array.isArray(v) && b && typeof b === "object"
        ? withFallback(b as Messages, v as Messages)
        : v;
  }
  return out;
}

/**
 * Messages are resolved from the [locale] root param, so every page stays
 * statically prerendered per locale (no headers() read during render).
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const fromParams = await rootLocale().catch(() => undefined);
  const candidate = fromParams ?? (await requestLocale);
  const locale = isLocale(candidate) ? candidate : DEFAULT_LOCALE;

  const messages =
    locale === DEFAULT_LOCALE
      ? en
      : withFallback(en as Messages, (await import(`../../messages/${locale}.json`)).default);

  return {
    locale,
    messages,
    timeZone: "Asia/Kathmandu",
    onError(error) {
      if (process.env.NODE_ENV !== "production") console.warn(error.message);
    },
    getMessageFallback({ namespace, key }) {
      return [namespace, key].filter(Boolean).join(".");
    },
  };
});
