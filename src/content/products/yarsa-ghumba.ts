import type { LiveProduct } from "../types";

/**
 * Product #1: Yarsa Ghumba (Ophiocordyceps sinensis).
 *
 * Frame indices are 0-based: picking 0..120, hero-rotate 0..120, hero-anatomy 0..240.
 * Stage keys chain: a chapter's first key repeats the previous chapter's last
 * key whenever the same object carries over, so the object never jumps.
 */
export const yarsaGhumba = {
  id: "yarsa-ghumba",
  slug: "yarsa-ghumba",
  status: "live",
  order: 1,
  messages: "products.yarsa",
  accent: { primary: "#B88446", glow: "#E4BD84", deep: "#3E271A" },
  moqGrams: 5,
  sequences: { intro: "picking", hero: "hero-rotate", anatomy: "hero-anatomy" },

  chapters: [
    {
      // 1. The find: a harvester parts the grass, finds the stroma, lifts the piece to the sky.
      id: "find",
      kind: "film",
      length: 4,
      mobileLength: 3.2,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      hideInNav: true,
      layer: {
        sequence: "picking",
        fit: "cover",
        // Slow zones: the first glimpse (~0.2), the lift (~0.7) and the held smile (0.9+).
        travel: [
          [0, 0],
          [0.12, 18],
          [0.26, 30],
          [0.42, 62],
          [0.6, 86],
          [0.74, 98],
          [0.9, 116],
          [1, 120],
        ],
        desktop: [
          { at: 0, x: 0, y: 0, scale: 1.06, feather: 0 },
          { at: 0.85, x: 0, y: 0, scale: 1, feather: 0 },
          { at: 1, x: 0, y: 0, scale: 1, feather: 0.2, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: 0, scale: 1.04, feather: 0 },
          { at: 1, x: 0, y: 0, scale: 1, feather: 0.2, opacity: 0 },
        ],
        veil: [
          [0, 0.35],
          [0.3, 0.15],
          [0.62, 0.15],
          [0.75, 0.3],
          [1, 0.45],
        ],
      },
    },
    {
      // 2. The wild piece becomes the product: object right of centre, headline + CTA left.
      id: "hero",
      kind: "hero",
      length: 1.8,
      side: "left",
      theme: "dark",
      wipeIn: "gold-bar",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 0],
          [1, 24],
        ],
        desktop: [
          { at: 0, x: 0.17, y: -0.01, scale: 0.94, feather: 0.55, opacity: 0 },
          { at: 0.15, x: 0.17, y: -0.01, scale: 1.02, feather: 0.55, opacity: 1 },
          { at: 1, x: 0.2, y: 0, scale: 0.92, feather: 0.6 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.16, scale: 1.25, feather: 0.5, opacity: 0 },
          { at: 0.15, x: 0, y: -0.16, scale: 1.35, feather: 0.5, opacity: 1 },
          { at: 1, x: 0, y: -0.2, scale: 1.3, feather: 0.5 },
        ],
      },
    },
    {
      // 3. Names and history: object right, text left; the multilingual name ribbon.
      id: "names",
      kind: "story",
      length: 1.6,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 24],
          [1, 48],
        ],
        desktop: [
          { at: 0, x: 0.2, y: 0, scale: 0.92, feather: 0.6 },
          { at: 1, x: 0.24, y: 0.02, scale: 0.82, feather: 0.6 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.2, scale: 1.3, feather: 0.5 },
          { at: 1, x: 0, y: -0.22, scale: 1.2, feather: 0.5 },
        ],
      },
    },
    {
      // 4. Four hubs: parallax mountains, object retreats to a corner.
      id: "hubs",
      kind: "parallax",
      length: 1.8,
      side: "right",
      theme: "dark",
      wipeIn: "gold-bar",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 48],
          [1, 54],
        ],
        desktop: [
          { at: 0, x: 0.24, y: 0.02, scale: 0.82, feather: 0.6 },
          { at: 0.3, x: -0.3, y: -0.22, scale: 0.36, feather: 0.75, opacity: 0.75 },
          { at: 1, x: -0.3, y: -0.22, scale: 0.36, feather: 0.75, opacity: 0.6 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.22, scale: 1.2, feather: 0.5 },
          { at: 0.3, x: 0, y: -0.34, scale: 0.55, feather: 0.7, opacity: 0.5 },
          { at: 1, x: 0, y: -0.34, scale: 0.55, feather: 0.7, opacity: 0.4 },
        ],
      },
    },
    {
      // 5. Season and rarity: a calm, almost empty stage.
      id: "season",
      kind: "story",
      length: 1.4,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 54],
          [1, 60],
        ],
        desktop: [
          { at: 0, x: -0.3, y: -0.22, scale: 0.36, feather: 0.75, opacity: 0.6 },
          { at: 0.5, x: 0.26, y: 0.05, scale: 0.7, feather: 0.65, opacity: 0.9 },
          { at: 1, x: 0.26, y: 0.05, scale: 0.72, feather: 0.65 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.34, scale: 0.55, feather: 0.7, opacity: 0.4 },
          { at: 0.5, x: 0, y: -0.24, scale: 1.1, feather: 0.55, opacity: 0.9 },
          { at: 1, x: 0, y: -0.24, scale: 1.1, feather: 0.55 },
        ],
      },
    },
    {
      // 6. Traditional use: object swaps to the left, text right.
      id: "tradition",
      kind: "story",
      length: 1.6,
      side: "right",
      theme: "dark",
      wipeIn: "none",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 60],
          [1, 72],
        ],
        desktop: [
          { at: 0, x: 0.26, y: 0.05, scale: 0.72, feather: 0.65 },
          { at: 0.45, x: -0.25, y: 0, scale: 0.74, feather: 0.6 },
          { at: 1, x: -0.25, y: 0, scale: 0.78, feather: 0.6, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.24, scale: 1.1, feather: 0.55 },
          { at: 1, x: 0, y: -0.22, scale: 1.2, feather: 0.55, opacity: 0 },
        ],
      },
    },
    {
      // 7. Anatomy: the white light-box; the piece splits; translated hotspots ride the leader lines.
      id: "anatomy",
      kind: "lightbox",
      length: 3,
      mobileLength: 2.4,
      side: "left",
      theme: "light",
      wipeIn: "white-glow",
      layer: {
        sequence: "hero-anatomy",
        fit: "contain",
        travel: [
          [0, 0],
          [0.14, 36],
          [0.3, 70],
          [0.72, 160],
          [0.86, 196],
          [1, 240],
        ],
        desktop: [
          { at: 0, x: 0.17, y: 0.02, scale: 0.9, feather: 0.35, opacity: 0 },
          { at: 0.08, x: 0.17, y: 0.02, scale: 0.9, feather: 0.35, opacity: 1 },
          { at: 0.92, x: 0.17, y: 0.02, scale: 0.9, feather: 0.35, opacity: 1 },
          { at: 1, x: 0.17, y: 0.02, scale: 0.9, feather: 0.35, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.24, scale: 1.45, feather: 0.3, opacity: 0 },
          { at: 0.08, x: 0, y: -0.24, scale: 1.45, feather: 0.3, opacity: 1 },
          { at: 0.92, x: 0, y: -0.24, scale: 1.45, feather: 0.3, opacity: 1 },
          { at: 1, x: 0, y: -0.24, scale: 1.45, feather: 0.3, opacity: 0 },
        ],
      },
    },
    {
      // 8. Grades and specifications: macro push-in behind the spec table.
      id: "grades",
      kind: "specs",
      length: 2,
      side: "left",
      theme: "dark",
      wipeIn: "dark",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 72],
          [1, 120],
        ],
        desktop: [
          { at: 0, x: 0.22, y: 0, scale: 0.85, feather: 0.6, opacity: 0 },
          { at: 0.12, x: 0.22, y: 0, scale: 0.9, feather: 0.6, opacity: 1 },
          { at: 1, x: 0.2, y: 0.02, scale: 1.15, feather: 0.6 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.24, scale: 1.1, feather: 0.55, opacity: 0 },
          { at: 0.12, x: 0, y: -0.24, scale: 1.15, feather: 0.55, opacity: 1 },
          { at: 1, x: 0, y: -0.24, scale: 1.35, feather: 0.55 },
        ],
      },
    },
    {
      // 9. Sourcing and quality: process timeline over parallax (process photos in Phase 5).
      id: "sourcing",
      kind: "parallax",
      length: 1.8,
      side: "right",
      theme: "dark",
      wipeIn: "gold-bar",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 120],
          [1, 120],
        ],
        desktop: [
          { at: 0, x: 0.2, y: 0.02, scale: 1.15, feather: 0.6 },
          { at: 0.25, x: 0.2, y: 0.02, scale: 1.2, feather: 0.7, opacity: 0 },
          { at: 1, x: 0.2, y: 0.02, scale: 1.2, feather: 0.7, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.24, scale: 1.35, feather: 0.55 },
          { at: 0.25, x: 0, y: -0.24, scale: 1.35, feather: 0.55, opacity: 0 },
          { at: 1, x: 0, y: -0.24, scale: 1.35, feather: 0.55, opacity: 0 },
        ],
      },
    },
    { id: "supply", kind: "panel", length: 1.4, side: "center", theme: "dark", wipeIn: "none" },
    { id: "next", kind: "registry", length: 1.6, side: "center", theme: "dark", wipeIn: "dark" },
    {
      // 12. The object returns for the quote; a slow full orbit while the form is filled.
      id: "quote",
      kind: "quote",
      length: 1.8,
      side: "left",
      theme: "dark",
      wipeIn: "gold-bar",
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 0],
          [1, 120],
        ],
        desktop: [
          { at: 0, x: 0.24, y: 0, scale: 0.6, feather: 0.7, opacity: 0 },
          { at: 0.2, x: 0.24, y: 0, scale: 0.78, feather: 0.65, opacity: 1 },
          { at: 1, x: 0.24, y: 0, scale: 0.8, feather: 0.65, opacity: 1 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.3, scale: 0.7, feather: 0.6, opacity: 0 },
          { at: 0.2, x: 0, y: -0.3, scale: 0.8, feather: 0.6, opacity: 0.5 },
          { at: 1, x: 0, y: -0.3, scale: 0.8, feather: 0.6, opacity: 0.35 },
        ],
      },
    },
  ],

  // Values live in messages (translated); status says whether the owner has confirmed them.
  specs: [
    { key: "scientificName", status: "confirmed", review: "high" },
    { key: "origin", status: "confirmed", review: "high" },
    { key: "altitude", status: "confirmed", review: "high" },
    { key: "season", status: "confirmed", review: "high" },
    { key: "form", status: "draft", review: "high" },
    { key: "grade", status: "confirmed", review: "high" },
    { key: "piecesPerKg", status: "draft", review: "high" },
    { key: "length", status: "draft", review: "high" },
    { key: "colour", status: "draft", review: "high" },
    { key: "broken", status: "draft", review: "high" },
    { key: "moisture", status: "draft", review: "high" },
    { key: "packaging", status: "draft", review: "high" },
    { key: "moq", status: "confirmed", review: "high" },
  ],
  grades: [
    { id: "aPlus", availability: "core", status: "confirmed", heroFrame: 96 },
    { id: "a", availability: "seasonal", status: "confirmed", heroFrame: 60 },
  ],
} as const satisfies LiveProduct;
