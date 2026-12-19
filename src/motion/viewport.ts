"use client";

/**
 * The viewport, read once and cached until a resize. window.innerWidth/innerHeight and
 * matchMedia(...).matches force the browser to bring style and layout up to date; scenes
 * that read them while hydrating (each right after writing its own styles) would force one
 * layout per scene. Values here only change on resize or orientation change.
 */
type View = { w: number; h: number; mobile: boolean; fine: boolean; reduced: boolean };
let cache: View | null = null;

if (typeof window !== "undefined") {
  const drop = () => {
    cache = null;
  };
  window.addEventListener("resize", drop, { capture: true, passive: true });
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", drop);
  matchMedia("(pointer: fine)").addEventListener?.("change", drop);
}

export function viewport(): View {
  if (!cache) {
    const w = window.innerWidth;
    cache = {
      w,
      h: window.innerHeight,
      // Same threshold as the CSS (max-width: 767px), which also counts the scrollbar.
      mobile: w < 768,
      fine: matchMedia("(pointer: fine)").matches,
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  }
  return cache;
}
