import type { LiveProduct, LockedProduct, Product } from "../types";
import { yarsaGhumba } from "./yarsa-ghumba";

/**
 * The registry. Unlocking a product later = change `status` to "live" and give
 * it sequences, chapters and specs. Nothing else changes.
 *
 * No. 02 is shown only by its code name, "Buzz Button" (owner). Its species is kept in this
 * comment and in the review notes, never in messages or markup, until the owner reveals it:
 * Acmella oleracea (syn. Spilanthes acmella). Nos. 03–06 are mysteries: a number and "upcoming".
 */
const INK: LockedProduct["accent"] = { primary: "#0B0C0D", glow: "#3A3D40", deep: "#050606" };
const locked: LockedProduct[] = [
  { id: "next-02", slug: "next-02", status: "locked", order: 2, messages: "products.next02", accent: INK, reveal: "hint", outline: "bud" },
  ...[3, 4, 5, 6].map(
    (n): LockedProduct => ({
      id: `next-0${n}`,
      slug: `next-0${n}`,
      status: "locked",
      order: n,
      messages: "products.upcoming",
      accent: INK,
      reveal: "mystery",
    }),
  ),
];

export const PRODUCTS: readonly Product[] = [yarsaGhumba as LiveProduct, ...locked].sort((a, b) => a.order - b.order);

export const LIVE_PRODUCTS = PRODUCTS.filter((p): p is LiveProduct => p.status === "live");
export const LOCKED_PRODUCTS = PRODUCTS.filter((p): p is LockedProduct => p.status === "locked");

/** The product the homepage journey is built around. */
export const FEATURED: LiveProduct = LIVE_PRODUCTS[0];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
