import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/locales";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://butiii.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LOCALES.map((l) => [l.hreflang, `${SITE}/${l.code}`]));
  return LOCALES.map((l) => ({
    url: `${SITE}/${l.code}`,
    changeFrequency: "monthly",
    priority: l.code === "en" ? 1 : 0.8,
    alternates: { languages: { ...languages, "x-default": SITE } },
  }));
}
