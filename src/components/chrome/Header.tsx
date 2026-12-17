import { getLocale, getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { InfoDrawer } from "./InfoDrawer";
import { ScrollLink } from "./ScrollLink";

export async function Header() {
  const t = await getTranslations();
  const locale = await getLocale();
  return (
    <>
      <a href="#content" className="skip-link">
        {t("a11y.skipToContent")}
      </a>
      <header className="chrome fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-[max(1rem,3vw)] py-4">
        <a href={`/${locale}`} aria-label={t("header.home")} className="shrink-0">
          {/* The wordmark is light on dark; on the light-box it is inverted by CSS. */}
          <img src="/brand/wordmark.webp" alt="BUTIII" width={440} height={169} className="wordmark h-7 w-auto md:h-8" />
        </a>
        <nav className="flex items-center gap-1.5 md:gap-3" aria-label="BUTIII">
          <LanguageSwitcher placement="header" />
          <InfoDrawer />
          <ScrollLink to="quote" className="btn-gold btn-sm hidden sm:inline-flex">
            {t("header.requestQuote")}
          </ScrollLink>
        </nav>
      </header>
    </>
  );
}
