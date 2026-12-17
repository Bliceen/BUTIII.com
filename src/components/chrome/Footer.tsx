import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "./LanguageSwitcher";

/** Cached so prerendering stays deterministic; refreshed on each build. */
async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const t = await getTranslations();
  const year = await copyrightYear();
  return (
    <footer className="relative z-10 border-t border-white/8 bg-ink-950 px-[max(1.25rem,4vw)] pb-28 pt-16 sm:pb-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <img src="/brand/lockup-gold.webp" alt="BUTIII" width={900} height={772} loading="lazy" className="h-auto w-48" />
          <p className="display text-2xl text-gold-soft">{t("footer.tagline")}</p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="eyebrow opacity-60">{t("footer.language")}</p>
          <LanguageSwitcher placement="footer" />
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-6xl flex-col gap-4 text-xs opacity-60">
        <p className="measure-wide leading-relaxed">{t("footer.disclaimer")}</p>
        <p>{t("footer.rights", { year })}</p>
      </div>
    </footer>
  );
}
