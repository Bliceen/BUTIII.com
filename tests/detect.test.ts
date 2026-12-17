import { test } from "node:test";
import assert from "node:assert/strict";
import { acceptLanguageToLocale, countryToLocale, detectLocale, isBot } from "../src/i18n/detect";

test("manual cookie always wins over country and Accept-Language", () => {
  const r = detectLocale({ cookie: "de", country: "CN", acceptLanguage: "zh-CN,zh;q=0.9" });
  assert.deepEqual(r, { locale: "de", source: "cookie" });
});

test("invalid cookie is ignored", () => {
  assert.equal(detectLocale({ cookie: "xx", country: "JP", acceptLanguage: null }).locale, "ja");
});

test("country maps to its launch locale", () => {
  assert.equal(countryToLocale("HK"), "zh-HK");
  assert.equal(countryToLocale("TW"), "zh-TW");
  assert.equal(countryToLocale("AT"), "de");
  assert.equal(countryToLocale("TH"), "th");
  assert.equal(countryToLocale("BR"), null);
});

test("English-default country defers to a specific Accept-Language", () => {
  // A Japanese-speaking buyer travelling in the US still gets Japanese.
  assert.equal(detectLocale({ country: "US", acceptLanguage: "ja-JP,ja;q=0.9,en;q=0.5" }).locale, "ja");
});

test("Chinese variants resolve by region and script", () => {
  assert.equal(acceptLanguageToLocale("zh-TW"), "zh-TW");
  assert.equal(acceptLanguageToLocale("zh-Hant"), "zh-TW");
  assert.equal(acceptLanguageToLocale("zh-HK,zh;q=0.8"), "zh-HK");
  assert.equal(acceptLanguageToLocale("zh"), "zh-CN");
});

test("unknown everything falls back to English", () => {
  assert.equal(detectLocale({ country: "BR", acceptLanguage: "pt-BR" }).locale, "en");
});

test("crawlers are recognised", () => {
  assert.ok(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"));
  assert.ok(isBot("Mozilla/5.0 (compatible; Baiduspider/2.0)"));
  assert.ok(!isBot("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Safari/605.1.15"));
});
