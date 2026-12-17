import type { LiveProduct, LockedProduct, Product } from "../types";
import { yarsaGhumba } from "./yarsa-ghumba";

/**
 * The registry. Unlocking a product later = change `status` to "live" and give
 * it sequences, chapters and specs. Nothing else changes.
 *
 * The two locked teasers borrow the second and third "i" of the BUTiii mark
 * (mountain, botanical) as their silhouettes until real teaser art exists.
 */
const locked: LockedProduct[] = [
  {
    id: "next-02",
    slug: "next-02",
    status: "locked",
    order: 2,
    messages: "products.next02",
    accent: { primary: "#9BA7B0", glow: "#D7E0E6", deep: "#26313A" },
    glyph: 2,
  },
  {
    id: "next-03",
    slug: "next-03",
    status: "locked",
    order: 3,
    messages: "products.next03",
    accent: { primary: "#8E9A6B", glow: "#CAD3A6", deep: "#2B3220" },
    glyph: 3,
  },
];

export const PRODUCTS: readonly Product[] = [yarsaGhumba as LiveProduct, ...locked].sort((a, b) => a.order - b.order);

export const LIVE_PRODUCTS = PRODUCTS.filter((p): p is LiveProduct => p.status === "live");
export const LOCKED_PRODUCTS = PRODUCTS.filter((p): p is LockedProduct => p.status === "locked");

/** The product the homepage journey is built around. */
export const FEATURED: LiveProduct = LIVE_PRODUCTS[0];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
