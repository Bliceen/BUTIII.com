import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { preload } from "react-dom";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { LOCALES, LOCALE_CODES, isLocale, localeDef } from "@/i18n/locales";
import "../globals.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://butiii.com";

/** Every locale is prerendered; unknown segments 404 in the layout. */
/** Share card (scripts/build-brand.mjs). /brand is cached for a day, so a new card shows up without a rename. */
const OG_IMAGE = {
  url: "/brand/og.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "A whole wild Yarsagumba piece on a dark stage, beside the BUTIII lockup",
};

export function generateStaticParams() {
  return LOCALE_CODES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#1E2123",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  if (!isLocale(locale)) return {};
  const t = await getTranslations("meta");
  const def = localeDef(locale);
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l.hreflang, `/${l.code}`]));
  languages["x-default"] = "/";
  return {
    metadataBase: new URL(SITE),
    title: t("title"),
    description: t("description"),
    applicationName: "BUTIII",
    alternates: { canonical: `/${locale}`, languages },
    openGraph: {
      type: "website",
      siteName: "BUTIII",
      title: t("title"),
      description: t("description"),
      url: `/${locale}`,
      locale: def.og,
      alternateLocale: LOCALES.filter((l) => l.code !== locale).map((l) => l.og),
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description"), images: [OG_IMAGE] },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

/** Only what client components translate ships to the browser. */
const CLIENT_NAMESPACES = ["a11y", "header", "locale", "nav", "info", "registry"] as const;

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!isLocale(locale)) notFound();
  const def = localeDef(locale);
  const all = (await getMessages()) as Record<string, unknown>;
  const messages = Object.fromEntries(CLIENT_NAMESPACES.map((k) => [k, all[k]]));

  // Latin display + UI faces are needed by every locale (brand words, numbers).
  preload("/fonts/cormorant-garamond/cormorant-garamond-latin-500-italic.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  preload("/fonts/inter/inter-latin-wght-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });

  const extraScript = def.script !== "latin" && def.script !== "cyrillic" ? def.script : null;

  return (
    <html lang={def.hreflang} dir={def.dir} data-script={def.script} data-theme="dark" data-locale={locale} suppressHydrationWarning>
      <head>
        {/* Before first paint: mark JS as available (the preloader only exists with JS) and
            restore scroll to the top so the intro always starts at the find. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(d){d.classList.add("js");d.dataset.intro="loading";if(!location.hash&&"scrollRestoration"in history){history.scrollRestoration="manual";scrollTo(0,0)}})(document.documentElement)`,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-css-tags -- self-hosted per-script font CSS, hoisted by React */}
        <link rel="stylesheet" href="/fonts/base.css" precedence="default" />
        {extraScript && <link rel="stylesheet" href={`/fonts/${extraScript}.css`} precedence="default" />}
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
