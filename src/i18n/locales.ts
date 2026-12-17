/**
 * The single source of truth for every launch locale.
 *
 * Adding a language = one entry here + one file in /messages. Nothing else in
 * the codebase lists locales by hand.
 */

export type Script = "latin" | "cyrillic" | "sc" | "tc" | "jp" | "kr" | "thai";

export type LocaleDef = {
  /** URL segment and message-file name. */
  code: string;
  /** Value for <html lang> and hreflang. */
  hreflang: string;
  /** Open Graph locale. */
  og: string;
  /** Name in its own language: what the switcher shows first. */
  native: string;
  /** English name: shown second, and searched too. */
  english: string;
  /** Extra search words (country names, romanisations). */
  keywords: string[];
  dir: "ltr" | "rtl";
  /** Which self-hosted display font stack to load. */
  script: Script;
  /** ISO 3166-1 alpha-2 countries that default to this locale. */
  countries: string[];
};

export const LOCALES = [
  {
    code: "en",
    hreflang: "en",
    og: "en_US",
    native: "English",
    english: "English",
    keywords: ["united states", "united kingdom", "australia", "usa", "uk", "global"],
    dir: "ltr",
    script: "latin",
    // Every unmapped country falls back to English too (see DEFAULT_LOCALE).
    countries: ["US", "GB", "AU", "NZ", "CA", "IE", "SG", "IN", "NP", "AE", "SA", "QA"],
  },
  {
    code: "zh-CN",
    hreflang: "zh-Hans-CN",
    og: "zh_CN",
    native: "简体中文",
    english: "Chinese (Simplified)",
    keywords: ["china", "mandarin", "zhongwen", "jianti", "中国"],
    dir: "ltr",
    script: "sc",
    countries: ["CN"],
  },
  {
    code: "zh-HK",
    hreflang: "zh-Hant-HK",
    og: "zh_HK",
    native: "繁體中文（香港）",
    english: "Chinese (Traditional, Hong Kong)",
    keywords: ["hong kong", "cantonese", "macau", "香港", "澳門"],
    dir: "ltr",
    script: "tc",
    countries: ["HK", "MO"],
  },
  {
    code: "zh-TW",
    hreflang: "zh-Hant-TW",
    og: "zh_TW",
    native: "繁體中文（台灣）",
    english: "Chinese (Traditional, Taiwan)",
    keywords: ["taiwan", "台灣", "臺灣"],
    dir: "ltr",
    script: "tc",
    countries: ["TW"],
  },
  {
    code: "ja",
    hreflang: "ja",
    og: "ja_JP",
    native: "日本語",
    english: "Japanese",
    keywords: ["japan", "nihongo", "日本"],
    dir: "ltr",
    script: "jp",
    countries: ["JP"],
  },
  {
    code: "ko",
    hreflang: "ko",
    og: "ko_KR",
    native: "한국어",
    english: "Korean",
    keywords: ["korea", "hangul", "한국"],
    dir: "ltr",
    script: "kr",
    countries: ["KR"],
  },
  {
    code: "th",
    hreflang: "th",
    og: "th_TH",
    native: "ไทย",
    english: "Thai",
    keywords: ["thailand", "thai"],
    dir: "ltr",
    script: "thai",
    countries: ["TH"],
  },
  {
    code: "vi",
    hreflang: "vi",
    og: "vi_VN",
    native: "Tiếng Việt",
    english: "Vietnamese",
    keywords: ["vietnam", "viet nam", "tieng viet"],
    dir: "ltr",
    script: "latin",
    countries: ["VN"],
  },
  {
    code: "ru",
    hreflang: "ru",
    og: "ru_RU",
    native: "Русский",
    english: "Russian",
    keywords: ["russia", "russkiy", "россия"],
    dir: "ltr",
    script: "cyrillic",
    countries: ["RU", "BY", "KZ", "KG"],
  },
  {
    code: "de",
    hreflang: "de",
    og: "de_DE",
    native: "Deutsch",
    english: "German",
    keywords: ["germany", "austria", "switzerland", "österreich", "schweiz"],
    dir: "ltr",
    script: "latin",
    countries: ["DE", "AT", "CH", "LI", "LU"],
  },
  {
    code: "fr",
    hreflang: "fr",
    og: "fr_FR",
    native: "Français",
    english: "French",
    keywords: ["france", "belgique", "belgium", "francais"],
    dir: "ltr",
    script: "latin",
    countries: ["FR", "BE", "MC"],
  },
  {
    code: "it",
    hreflang: "it",
    og: "it_IT",
    native: "Italiano",
    english: "Italian",
    keywords: ["italy", "italia"],
    dir: "ltr",
    script: "latin",
    countries: ["IT", "SM", "VA"],
  },
  // Arabic (RTL) is wired end to end (dir, script, mirrored layout) but held
  // back from launch at the owner's request. To enable: add
  // { code: "ar", hreflang: "ar", og: "ar_AE", native: "العربية", dir: "rtl", script: "arabic", countries: ["AE","SA","QA","KW","BH","OM"] }
  // plus messages/ar.json and the Arabic font stack in scripts/build-fonts.mjs.
] as const satisfies readonly LocaleDef[];

export type Locale = (typeof LOCALES)[number]["code"];

export const LOCALE_CODES = LOCALES.map((l) => l.code) as Locale[];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (value: string | undefined | null): value is Locale =>
  !!value && (LOCALE_CODES as string[]).includes(value);

export const localeDef = (code: Locale): LocaleDef =>
  LOCALES.find((l) => l.code === code) as LocaleDef;
