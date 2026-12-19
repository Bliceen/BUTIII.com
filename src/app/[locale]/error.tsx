"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { COMPANY, mailHref } from "@/content/company";

/** If a chapter ever fails to render, the buyer still gets a way back and a way to reach us. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("error");
  return (
    <main className="grid min-h-svh place-items-center p-8 text-center">
      <div className="flex flex-col items-center gap-5">
        <h1 className="eyebrow text-gold-soft">{t("title")}</h1>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-ghost" onClick={() => retry()}>
            {t("retry")}
          </button>
          <Link href="/" className="btn-ghost">
            {t("home")}
          </Link>
        </div>
        <a href={mailHref()} className="text-sm opacity-80 underline underline-offset-4">
          {COMPANY.email}
        </a>
      </div>
    </main>
  );
}
