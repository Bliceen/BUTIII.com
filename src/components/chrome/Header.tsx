import { getLocale, getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { InfoDrawer } from "./InfoDrawer";
import { ScrollLink } from "./ScrollLink";
import { SoundToggle } from "./SoundToggle";
import { WORDMARK } from "@/content/brand.generated";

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
          {/* Gold on the dark stage, umber ink on the light-box; the preloader lands exactly here. */}
          <span data-wordmark className="wordmark relative block h-8 md:h-10" style={{ aspectRatio: WORDMARK.aspect }}>
            <img src="/brand/wordmark-gold.webp" alt="BUTIII" width={880} height={337} className="wordmark-gold absolute inset-0 h-full w-full" />
            <img src="/brand/wordmark-ink.webp" alt="" width={880} height={337} className="wordmark-ink absolute inset-0 h-full w-full" />
          </span>
        </a>
        <nav className="flex items-center gap-1.5 md:gap-3" aria-label="BUTIII">
          <SoundToggle />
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
