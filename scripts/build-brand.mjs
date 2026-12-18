#!/usr/bin/env node
/**
 * Web brand assets from the two official lockups (auto-traced SVGs, 0.7–1 MB
 * each: too heavy to ship as vectors).
 *
 *   brand/source/butiii-lockup-dark.svg   gold on charcoal   -> dark stage
 *   brand/source/butiii-lockup-light.svg  umber on parchment -> light-box
 *
 * Outputs (flat backgrounds keyed out to transparency):
 *   public/brand/wordmark-gold.webp, wordmark-ink.webp   header (same crop box)
 *   public/brand/seal-gold.webp, lockup-gold.webp         footer
 *   public/brand/loader/{but,i1,i2,i3}.webp               preloader layers
 *   src/content/brand.generated.ts                        layer boxes + pixel masks
 *   src/app/icon.png, apple-icon.png; public/brand/og.jpg (share image, set in the layout metadata)
 *
 * Boxes are in the 2048 px render. Re-run: node scripts/build-brand.mjs
 */
import sharp from "sharp";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

const ROOT = path.resolve(import.meta.dirname, "..");
const P = (p) => path.join(ROOT, p);
await mkdir(P("public/brand/loader"), { recursive: true });

/** Render a lockup and key its flat background out to alpha, un-mixing edge colours. */
async function keyed(file, bg) {
  const { data, info } = await sharp(P(file), { density: 72 }).resize(2048, 2048).raw().toBuffer({ resolveWithObject: true });
  const C = info.channels;
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, o = 0; i < data.length; i += C, o += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const d = Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2]));
    const a = Math.min(1, d / 70);
    if (a <= 0.02) continue;
    out[o] = Math.max(0, Math.min(255, (r - bg[0] * (1 - a)) / a));
    out[o + 1] = Math.max(0, Math.min(255, (g - bg[1] * (1 - a)) / a));
    out[o + 2] = Math.max(0, Math.min(255, (b - bg[2] * (1 - a)) / a));
    out[o + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

const darkPng = await keyed("brand/source/butiii-lockup-dark.svg", [0x24, 0x28, 0x2b]);
const lightPng = await keyed("brand/source/butiii-lockup-light.svg", [0xf9, 0xf2, 0xe8]);

const cut = (src, [left, top, width, height]) => sharp(src).extract({ left, top, width, height }).png().toBuffer();
const erase = async (buf, [left, top, width, height]) => {
  const hole = await sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } } }).png().toBuffer();
  return sharp(buf).composite([{ input: hole, left, top, blend: "dest-out" }]).png().toBuffer();
};
const webp = (buf, width, out, quality = 90) =>
  sharp(buf).resize({ width }).webp({ quality, alphaQuality: 95, effort: 6 }).toFile(P(out));

// Wordmark box: B-U-T + the three i's (yarsa, mountain, prayer flag). The seal's
// lower rim dips into the top-left of the box and is erased.
const WORD = [360, 860, 1410, 540];
const SEAL_RIM = [0, 0, 935, 182];
// Part boxes inside WORD.
const PARTS = {
  but: [0, 180, 935, 360],
  i1: [935, 0, 105, 540],
  i2: [1055, 0, 140, 540],
  i3: [1205, 0, 205, 540],
};

const wordFrom = async (src) => erase(await cut(src, WORD), SEAL_RIM);
const wordGold = await wordFrom(darkPng);
const wordInk = await wordFrom(lightPng);
const OUT_W = 880; // 2x the largest header size
await webp(wordGold, OUT_W, "public/brand/wordmark-gold.webp");
await webp(wordInk, OUT_W, "public/brand/wordmark-ink.webp");

const layers = {};
for (const [name, box] of Object.entries(PARTS)) {
  // Loader layers are shown up to ~640 px wordmark width: 0.6x of the 2048 render is plenty.
  await webp(await cut(wordGold, box), Math.round(box[2] * 0.6), `public/brand/loader/${name}.webp`);
  layers[name] = { x: +(box[0] / WORD[2]).toFixed(5), y: +(box[1] / WORD[3]).toFixed(5), w: +(box[2] / WORD[2]).toFixed(5), h: +(box[3] / WORD[3]).toFixed(5) };
}

// Pixel masks for the loader: each i sampled on a 12 px grid (2048 space);
// every lit cell keeps the average colour of the artwork under it.
const CELL = 12;
const { data: wd } = await sharp(wordGold).raw().toBuffer({ resolveWithObject: true });
const masks = {};
for (const name of ["i1", "i2", "i3"]) {
  const [bx, by, bw, bh] = PARTS[name];
  const cols = Math.floor(bw / CELL);
  const rows = Math.floor(bh / CELL);
  const cells = [];
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      let a = 0, r = 0, g = 0, b = 0;
      for (let y = 0; y < CELL; y++) {
        for (let x = 0; x < CELL; x++) {
          const i = ((by + cy * CELL + y) * WORD[2] + bx + cx * CELL + x) * 4;
          const al = wd[i + 3] / 255;
          a += al;
          r += wd[i] * al;
          g += wd[i + 1] * al;
          b += wd[i + 2] * al;
        }
      }
      if (a / (CELL * CELL) < 0.3) continue;
      cells.push([cx, cy, ((Math.round(r / a) << 16) | (Math.round(g / a) << 8) | Math.round(b / a)) >>> 0]);
    }
  }
  masks[name] = { cols, rows, cells };
}

await writeFile(
  P("src/content/brand.generated.ts"),
  `// Generated by scripts/build-brand.mjs. Do not edit by hand.

/** Wordmark aspect (width / height) and its parts as fractions of the box. */
export const WORDMARK = {
  aspect: ${(WORD[2] / WORD[3]).toFixed(4)},
  layers: ${JSON.stringify(layers)},
} as const;

export type IMask = { cols: number; rows: number; cells: readonly (readonly [number, number, number])[] };

/** Loader pixel masks: [col, row, rgb] for every lit cell of each "i". */
export const I_MASKS: Record<"i1" | "i2" | "i3", IMask> = ${JSON.stringify(masks)};
`,
);

// Seal and full lockup (gold) for the footer and icons.
const SEAL = [760, 445, 530, 525];
const seal = await cut(darkPng, SEAL);
await webp(seal, 480, "public/brand/seal-gold.webp");
await webp(await cut(darkPng, [360, 440, 1410, 1210]), 900, "public/brand/lockup-gold.webp", 88);

// Icons: the seal on the stage colour.
const s440 = await sharp(seal).resize(440, 440, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const square = (size, inner) =>
  sharp({ create: { width: size, height: size, channels: 4, background: "#1E2123" } }).composite([{ input: inner, gravity: "center" }]).png();
await square(512, s440).toFile(P("src/app/icon.png"));
await square(180, await sharp(s440).resize(156, 156).png().toBuffer()).toFile(P("src/app/apple-icon.png"));

const bgImg = await sharp(P("public/sequences/hero-rotate/poster-end.webp")).resize(1200, 630, { fit: "cover" }).blur(8).modulate({ brightness: 0.32 }).png().toBuffer();
await sharp(bgImg)
  .composite([{ input: await sharp(await cut(darkPng, [360, 440, 1410, 1210])).resize({ height: 500 }).png().toBuffer(), gravity: "center" }])
  .jpeg({ quality: 84 })
  .toFile(P("public/brand/og.jpg"));

console.log("brand assets written; pixel cells:", Object.fromEntries(Object.entries(masks).map(([k, v]) => [k, v.cells.length])));
