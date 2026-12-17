"use client";

import { useTranslations } from "next-intl";
import { useJourney } from "@/motion/store";
import { FEATURED } from "@/content/products";
import { ScrollLink } from "./ScrollLink";

/** Side chapter navigation. Index in the store counts every chapter, nav skips hidden ones. */
export function ChapterDots({ items }: { items: { id: string; label: string }[] }) {
  const t = useTranslations("nav");
  const active = useJourney((s) => s.active);
  const activeId = FEATURED.chapters[active]?.id;
  return (
    <nav aria-label={t("chapters")} className="dots fixed end-4 top-1/2 z-40 hidden -translate-y-1/2 md:block">
      <ol className="flex flex-col gap-2.5">
        {items.map((it) => {
          const on = it.id === activeId;
          return (
            <li key={it.id}>
              <ScrollLink to={it.id} aria-label={t("goTo", { chapter: it.label })} aria-current={on ? "step" : undefined} className="dot group">
                <span className="dot-label">{it.label}</span>
                <span className="dot-mark" />
              </ScrollLink>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
