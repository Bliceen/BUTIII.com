"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { FEATURED } from "@/content/products";
import { useJourney } from "@/motion/store";
import { setAmbient, setSceneLevel } from "@/sound/ambient";

const PREF = "butiii-sound";

/** Ambient sound toggle. Off by default; a stored "on" resumes at the next gesture. */
export function SoundToggle() {
  const t = useTranslations("header");
  const [on, setOn] = useState(false);
  const active = useJourney((s) => s.active);

  useEffect(() => {
    setSceneLevel(FEATURED.chapters[active]?.atmosphere?.sound ?? 1);
  }, [active]);

  useEffect(() => {
    if (localStorage.getItem(PREF) !== "on") return;
    // Browsers allow audio only after a gesture: resume on the first one.
    const resume = () => {
      setOn(true);
      void setAmbient(true);
    };
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, []);

  const toggle = () => {
    const next = !on;
    setOn(next);
    localStorage.setItem(PREF, next ? "on" : "off");
    void setAmbient(next);
  };

  return (
    <button
      type="button"
      className="chrome-btn sound-btn"
      aria-pressed={on}
      aria-label={on ? t("soundOff") : t("soundOn")}
      title={on ? t("soundOff") : t("soundOn")}
      onClick={toggle}
      data-on={on}
    >
      <span className="eq" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="hidden lg:inline">{t("sound")}</span>
    </button>
  );
}
