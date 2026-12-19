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
  // Owner: "depends, but mostly between May and June".
  season: { peak: [5, 6] },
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
      atmosphere: { dust: 0.1, sound: 1 },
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
        // Hand-off: from 0.78 the camera dives into the lifted piece (frame
        // point ≈ 0.42, 0.70) and the meadow fades into the dark stage, where the
        // studio piece emerges in the next chapter. No flare: one calm background.
        desktop: [
          { at: 0, x: 0, y: 0, scale: 1.06, feather: 0 },
          { at: 0.78, x: 0, y: 0, scale: 1, feather: 0 },
          { at: 0.95, x: 0.21, y: -0.48, scale: 2.4, feather: 0.2 },
          { at: 1, x: 0.23, y: -0.52, scale: 2.6, feather: 0.45, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: 0, scale: 1.04, feather: 0 },
          { at: 0.8, x: 0, y: 0, scale: 1, feather: 0 },
          { at: 0.95, x: 0.55, y: -0.36, scale: 1.8, feather: 0.2 },
          { at: 1, x: 0.6, y: -0.4, scale: 2, feather: 0.45, opacity: 0 },
        ],
        veil: [
          [0, 0.35],
          [0.3, 0.15],
          [0.62, 0.15],
          [0.74, 0.3],
          [0.82, 0.22],
          // The dive passes through a bright sky: dim it steadily into the stage colour,
          // so the page never flashes light on its way into the dark hero.
          [0.93, 0.62],
          [1, 0.92],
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
      atmosphere: { dust: 1 },
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 0],
          [1, 24],
        ],
        halo: [
          [0, 0],
          [0.16, 0.4],
          [1, 0.4],
        ],
        desktop: [
          { at: 0, x: 0.03, y: -0.01, scale: 1.32, feather: 0.55, opacity: 0 },
          { at: 0.16, x: 0.17, y: -0.01, scale: 1.02, feather: 0.55, opacity: 1 },
          { at: 1, x: 0.2, y: 0, scale: 0.92, feather: 0.6 },
        ],
        mobile: [
          // Phones: the piece rides above the copy (the hero copy is the longest on the page).
          { at: 0, x: 0, y: -0.31, scale: 1.4, feather: 0.5, opacity: 0 },
          { at: 0.15, x: 0, y: -0.33, scale: 1.1, feather: 0.5, opacity: 1 },
          { at: 1, x: 0, y: -0.32, scale: 1.12, feather: 0.5 },
        ],
      },
    },
    {
      // 3. Names and history: object right, text left; the names roll through their own scripts.
      id: "names",
      kind: "story",
      feature: "names",
      length: 1.8,
      mobileLength: 2,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      atmosphere: { dust: 0.6 },
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 24],
          [1, 48],
        ],
        halo: [
          [0, 0.4],
          [1, 0.25],
        ],
        desktop: [
          { at: 0, x: 0.2, y: 0, scale: 0.92, feather: 0.6 },
          { at: 1, x: 0.27, y: 0.02, scale: 0.74, feather: 0.6 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.32, scale: 1.12, feather: 0.5 },
          { at: 1, x: 0, y: -0.34, scale: 0.95, feather: 0.5 },
        ],
      },
    },
    {
      // 4. Origin: the piece shrinks into the map and becomes the light of the four hubs;
      // the map draws itself, zooms into the far west and the districts ignite one by one.
      id: "hubs",
      kind: "parallax",
      length: 2.2,
      mobileLength: 2,
      side: "left",
      theme: "dark",
      wipeIn: "gold-bar",
      atmosphere: { dust: 0.3 },
      scene: {
        type: "map",
        hubs: ["dolpa", "jumla", "bajhang", "darchula"],
        anchor: { desktop: [0.08, -0.06], mobile: [-0.16, -0.3] },
        width: { desktop: 0.5, mobile: 1 },
        zoom: { desktop: 2.1, mobile: 1.4 },
        backdrop: "chorten-valley",
      },
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 48],
          [0.2, 56],
          [1, 56],
        ],
        halo: [
          [0, 0.25],
          [0.18, 0.6],
          [0.24, 0],
        ],
        // The last visible key sits exactly on the map's hub cluster (scene.anchor).
        desktop: [
          { at: 0, x: 0.27, y: 0.02, scale: 0.74, feather: 0.6 },
          { at: 0.17, x: 0.08, y: -0.06, scale: 0.14, feather: 0.7, opacity: 0.95 },
          { at: 0.23, x: 0.08, y: -0.06, scale: 0.05, feather: 0.8, opacity: 0 },
          { at: 1, x: 0.08, y: -0.06, scale: 0.05, feather: 0.8, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.34, scale: 0.95, feather: 0.5 },
          { at: 0.17, x: -0.16, y: -0.3, scale: 0.2, feather: 0.7, opacity: 0.95 },
          { at: 0.23, x: -0.16, y: -0.3, scale: 0.08, feather: 0.8, opacity: 0 },
          { at: 1, x: -0.16, y: -0.3, scale: 0.08, feather: 0.8, opacity: 0 },
        ],
      },
    },
    {
      // 5. The high pastures: the camera flies up through the owner's photographs
      // (pass, chorten, camp, mist, tents); the object rests off stage.
      id: "highlands",
      kind: "parallax",
      length: 2.6,
      mobileLength: 2.2,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      atmosphere: { dust: 0.25, sound: 1 },
      scene: {
        type: "flythrough",
        // Hub per photo: the chorten valley is Dolpa (owner). The others are illustrative,
        // spread over the other hubs [CONFIRM WITH OWNER]; the inset map and the sourcing
        // arc follow these. Keep each photo on one hub everywhere.
        plates: [
          { photo: "prayer-flags-pass", caption: "flags", desktop: [0.16, -0.02], mobile: [0, -0.21], hub: "darchula" },
          { photo: "chorten-valley", caption: "chorten", desktop: [0.2, 0.04], mobile: [0.04, -0.21], hub: "dolpa" },
          { photo: "high-camp", caption: "camp", desktop: [0.12, -0.05], mobile: [-0.03, -0.21], hub: "jumla" },
          { photo: "harvesters-mist", caption: "mist", desktop: [0.2, 0.02], mobile: [0.03, -0.21], hub: "jumla" },
          { photo: "harvest-camp", caption: "tents", desktop: [0.15, -0.01], mobile: [0, -0.21], hub: "bajhang" },
        ],
      },
    },
    {
      // 6. Season and rarity: the piece returns to a calm stage; the harvest calendar sweeps.
      id: "season",
      kind: "story",
      feature: "calendar",
      length: 1.6,
      mobileLength: 1.8,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      atmosphere: { dust: 0.5 },
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 56],
          [1, 64],
        ],
        halo: [
          [0, 0],
          [0.3, 0.5],
          [1, 0.3],
        ],
        desktop: [
          { at: 0, x: 0.24, y: 0.07, scale: 0.44, feather: 0.7, opacity: 0 },
          { at: 0.3, x: 0.24, y: 0.04, scale: 0.58, feather: 0.65, opacity: 1 },
          { at: 0.8, x: 0.24, y: 0.04, scale: 0.62, feather: 0.65 },
          // Bows out on the right before the next copy (also on the right) rises into view.
          { at: 1, x: 0.28, y: 0.04, scale: 0.58, feather: 0.7, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.3, scale: 0.7, feather: 0.6, opacity: 0 },
          { at: 0.3, x: 0, y: -0.34, scale: 0.85, feather: 0.55, opacity: 1 },
          { at: 1, x: 0, y: -0.34, scale: 0.88, feather: 0.55 },
        ],
      },
    },
    {
      // 7. Traditional use: object swaps to the left, text right.
      id: "tradition",
      kind: "story",
      length: 1.6,
      side: "right",
      theme: "dark",
      wipeIn: "none",
      atmosphere: { dust: 0.6 },
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 64],
          [1, 72],
        ],
        // The copy is on the right, where the piece rested: it left there at the end of the season
        // and comes back on the left, instead of sliding across behind the words.
        desktop: [
          { at: 0, x: 0.28, y: 0.04, scale: 0.58, feather: 0.7, opacity: 0 },
          { at: 0.02, x: -0.31, y: 0.01, scale: 0.5, feather: 0.7, opacity: 0 },
          { at: 0.3, x: -0.26, y: 0, scale: 0.56, feather: 0.62, opacity: 1 },
          { at: 1, x: -0.26, y: 0, scale: 0.6, feather: 0.62, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.34, scale: 0.88, feather: 0.55 },
          { at: 1, x: 0, y: -0.3, scale: 1, feather: 0.55, opacity: 0 },
        ],
      },
    },
    {
      // 8. Anatomy: the piece splits on the same dark stage (frames are matted off their white
      // studio backdrop); translated labels draw on, and each part opens as a close-up.
      id: "anatomy",
      kind: "lightbox",
      length: 3.2,
      mobileLength: 2.6,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      atmosphere: { dust: 0, sound: 0.7 },
      // The film splits by frame 90 and the three pieces hold still until ~165: the labels
      // live in that stretch. Points are measured on the held frames (1920 x 1080, 0..1).
      scene: {
        type: "anatomy",
        window: [0.28, 0.74],
        parts: [
          { id: "host", at: [0.27, 0.52], label: [0.25, 0.3], place: "n", box: [0.116, 0.439, 0.421, 0.77], photo: "macro-segments" },
          { id: "section", at: [0.515, 0.545], label: [0.47, 0.3], place: "n", box: [0.464, 0.419, 0.606, 0.667], photo: "macro-section" },
          { id: "junction", at: [0.715, 0.575], label: [0.7, 0.86], place: "s", box: [0.618, 0.45, 0.76, 0.66], photo: "macro-junction" },
          { id: "stroma", at: [0.835, 0.4], label: [0.9, 0.72], place: "sw", box: [0.74, 0.14, 0.87, 0.6], photo: "macro-ventral" },
          { id: "apex", at: [0.765, 0.115], label: [0.63, 0.1], place: "w", box: [0.74, 0.095, 0.83, 0.17], photo: "macro-apex" },
        ],
        // Two more plates, reached from the copy and by stepping on in the light-box.
        extras: [
          { id: "whole", photo: "macro-whole", box: [0.116, 0.095, 0.87, 0.77] },
          { id: "sides", photo: "macro-sides", box: [0.116, 0.095, 0.87, 0.77] },
        ],
      },
      layer: {
        sequence: "hero-anatomy",
        fit: "contain",
        travel: [
          [0, 0],
          [0.12, 36],
          [0.26, 90],
          [0.74, 160],
          [0.86, 196],
          [1, 240],
        ],
        desktop: [
          { at: 0, x: 0.17, y: 0.02, scale: 0.7, feather: 0.2, opacity: 0 },
          { at: 0.08, x: 0.17, y: 0.02, scale: 0.7, feather: 0.2, opacity: 1 },
          { at: 0.92, x: 0.17, y: 0.02, scale: 0.7, feather: 0.2, opacity: 1 },
          { at: 1, x: 0.17, y: 0.02, scale: 0.7, feather: 0.2, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.265, scale: 1.05, feather: 0.15, opacity: 0 },
          { at: 0.08, x: 0, y: -0.265, scale: 1.05, feather: 0.15, opacity: 1 },
          { at: 0.92, x: 0, y: -0.265, scale: 1.05, feather: 0.15, opacity: 1 },
          { at: 1, x: 0, y: -0.265, scale: 1.05, feather: 0.15, opacity: 0 },
        ],
      },
    },
    {
      // 9. Grades and terms: four thick cards on a drum (A+, A, sample, packing), then the
      // compact A+ / A table. The cards are the picture here: no film layer behind them.
      id: "grades",
      kind: "specs",
      length: 3.2,
      mobileLength: 3,
      side: "left",
      theme: "dark",
      wipeIn: "none",
      atmosphere: { dust: 0.35, sound: 0.55 },
    },
    {
      // 10. Sourcing: the four hubs on a turning arc, each pinned to its district by a thread.
      id: "sourcing",
      kind: "parallax",
      length: 2.6,
      mobileLength: 2.3,
      side: "right",
      theme: "dark",
      wipeIn: "gold-bar",
      atmosphere: { dust: 0.2 },
      scene: {
        type: "arc",
        // The chorten valley is Dolpa (owner); the others are illustrative [CONFIRM WITH OWNER].
        hubs: [
          // The chorten stands in the right third of the panorama: keep it in the portrait card.
          { hub: "dolpa", photo: "chorten-valley", focus: "79% 60%" },
          { hub: "jumla", photo: "high-camp" },
          { hub: "bajhang", photo: "harvest-camp" },
          { hub: "darchula", photo: "prayer-flags-pass" },
        ],
      },
    },
    {
      // 11. Process: the owner's timeline reference, as a line drawn by the scroll through six
      // steps from meadow to dispatch. Not pinned: the section is as tall as its steps.
      id: "process",
      kind: "timeline",
      length: 1,
      side: "center",
      theme: "dark",
      wipeIn: "gold-bar",
      atmosphere: { dust: 0.15, sound: 0.7 },
      steps: [
        { id: "harvest", photo: "harvesters-mist" },
        { id: "clean", photo: "fresh-heap" },
        { id: "dry", photo: "dried-closeup" },
        { id: "grade", photo: "dried-slate" },
        { id: "pack", photo: "dried-bowl" },
        { id: "dispatch", photo: "dried-wooden-tray" },
      ],
    },
    {
      // 12. Trust: years trading, then the document set as a fan of papers that lifts one sheet
      // at a time beside the named list. Document names per owner ("equipped with most"); every
      // one is flagged [CONFIRM WITH OWNER] in messages/_review.json until confirmed per lot.
      id: "trust",
      kind: "trust",
      length: 2.8,
      mobileLength: 2.6,
      side: "left",
      theme: "dark",
      wipeIn: "gold-bar",
      atmosphere: { dust: 0.25, sound: 0.6 },
      stats: [
        { id: "years", value: 6, suffix: "+" },
        { id: "districts", value: 4 },
        { id: "sample", value: 5, suffix: " g" },
      ],
      documents: [
        { group: "company", docs: ["registration", "tax", "exim"] },
        { group: "harvest", docs: ["forest", "origin", "phyto"] },
        { group: "shipment", docs: ["invoice", "grade", "lab"] },
      ],
    },
    { id: "supply", kind: "panel", length: 1.4, side: "center", theme: "dark", wipeIn: "none", atmosphere: { dust: 0.3, sound: 0.6 } },
    {
      // 14. Next from BUTIII: the products to come on a slow pinwheel (owner's v2 reference), the
      // list beside it, and an optional "notify me" form. Not pinned: as tall as its content.
      id: "next",
      kind: "registry",
      length: 1,
      side: "left",
      theme: "dark",
      wipeIn: "gold-bar",
      atmosphere: { dust: 0.4 },
    },
    {
      // 15. Request a quote (in flow, as tall as the sheet); the piece keeps a slow orbit behind it.
      id: "quote",
      kind: "quote",
      length: 1,
      side: "left",
      theme: "dark",
      wipeIn: "gold-bar",
      atmosphere: { dust: 0.7, sound: 0.45 },
      layer: {
        sequence: "hero-rotate",
        fit: "contain",
        travel: [
          [0, 0],
          [1, 120],
        ],
        halo: [
          [0, 0],
          [0.2, 0.45],
          [1, 0.45],
        ],
        // Behind the sheet: up and to the right, clear of the direct-lines panel below it.
        desktop: [
          { at: 0, x: 0.2, y: -0.14, scale: 0.42, feather: 0.7, opacity: 0 },
          { at: 0.15, x: 0.2, y: -0.14, scale: 0.54, feather: 0.65, opacity: 0.9 },
          { at: 0.82, x: 0.2, y: -0.14, scale: 0.56, feather: 0.65, opacity: 0.9 },
          // Bows out before the questions, which have the stage to themselves.
          { at: 1, x: 0.2, y: -0.14, scale: 0.56, feather: 0.65, opacity: 0 },
        ],
        mobile: [
          { at: 0, x: 0, y: -0.3, scale: 0.6, feather: 0.6, opacity: 0 },
          { at: 0.15, x: 0, y: -0.3, scale: 0.7, feather: 0.6, opacity: 0.3 },
          { at: 0.85, x: 0, y: -0.3, scale: 0.7, feather: 0.6, opacity: 0.2 },
          { at: 1, x: 0, y: -0.3, scale: 0.7, feather: 0.6, opacity: 0 },
        ],
      },
    },
    {
      // 16. Questions buyers ask: in flow after the quote, the stage quiet behind it. Each answer
      // uses only owner-given facts; the full list is also published as FAQPage data.
      id: "faq",
      kind: "faq",
      length: 1,
      side: "left",
      theme: "dark",
      wipeIn: "gold-bar",
      atmosphere: { dust: 0.35 },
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
    { key: "packaging", status: "confirmed", review: "high" },
    { key: "moq", status: "confirmed", review: "high" },
  ],
  grades: [
    { id: "aPlus", availability: "core", status: "confirmed", heroFrame: 96 },
    { id: "a", availability: "seasonal", status: "confirmed", heroFrame: 60 },
  ],
} as const satisfies LiveProduct;
