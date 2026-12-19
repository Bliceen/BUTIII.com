import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/locales";

import { SITE } from "@/lib/site";

/** Every language of the journey page, then the privacy notice and terms in every language. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", changeFrequency: "monthly" as const, priority: (code: string) => (code === "en" ? 1 : 0.8), xDefault: SITE },
    { path: "/privacy", changeFrequency: "yearly" as const, priority: () => 0.3, xDefault: `${SITE}/en/privacy` },
    { path: "/terms", changeFrequency: "yearly" as const, priority: () => 0.3, xDefault: `${SITE}/en/terms` },
  ];
  return pages.flatMap((p) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [l.hreflang, `${SITE}/${l.code}${p.path}`]));
    return LOCALES.map((l) => ({
      url: `${SITE}/${l.code}${p.path}`,
      changeFrequency: p.changeFrequency,
      priority: p.priority(l.code),
      alternates: { languages: { ...languages, "x-default": p.xDefault } },
    }));
  });
}
