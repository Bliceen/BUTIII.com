#!/usr/bin/env node
/**
 * Web brand assets from the master logo (brand/source/butiii-logo-v2.svg, 6.7 MB,
 * ~9,900 auto-traced paths: far too heavy to ship).
 *
 *   public/brand/wordmark.webp   header (BUTiii only)
 *   public/brand/seal.webp       loader / footer
 *   public/brand/lockup.webp     full mark incl. tagline
 *   src/app/icon.png, apple-icon.png, opengraph-image.jpg
 *
 * Crop boxes are in the 2048 px render of the master. Re-run: node scripts/build-brand.mjs
 * When clean per-part SVGs arrive from the designer, replace this with SVGO output.
 */
import sharp from "sharp";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const P = (p) => path.join(ROOT, p);

const master = await sharp(P("brand/source/butiii-logo-v2.svg"), { density: 144 }).resize(2048, 2048).png().toBuffer();
const cut = async (left, top, width, height) => sharp(master).extract({ left, top, width, height }).png().toBuffer();
const trim = async (buf) => sharp(buf).trim({ threshold: 1 }).png().toBuffer();
const webp = (buf, width, out) => sharp(buf).resize({ width }).webp({ quality: 90, alphaQuality: 95 }).toFile(P(out));

// Wordmark: erase the seal's lower rim that sits above B-U-T.
const wordRegion = await cut(300, 850, 1520, 560);
const rim = await sharp({ create: { width: 995, height: 185, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } } }).png().toBuffer();
const word = await trim(await sharp(wordRegion).composite([{ input: rim, left: 0, top: 0, blend: "dest-out" }]).png().toBuffer());
await webp(word, 440, "public/brand/wordmark.webp");

const seal = await trim(await cut(740, 440, 560, 580));
await webp(seal, 320, "public/brand/seal.webp");

const lockup = await trim(await cut(300, 430, 1520, 1250));
await webp(lockup, 900, "public/brand/lockup.webp");

const s420 = await sharp(seal).resize(420, 420, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const square = (size, inner) =>
  sharp({ create: { width: size, height: size, channels: 4, background: "#1E2123" } })
    .composite([{ input: inner, gravity: "center" }])
    .png();
await square(512, s420).toFile(P("src/app/icon.png"));
await square(180, await sharp(s420).resize(150, 150).png().toBuffer()).toFile(P("src/app/apple-icon.png"));

const bg = await sharp(P("public/sequences/hero-rotate/poster-end.webp")).resize(1200, 630, { fit: "cover" }).blur(8).modulate({ brightness: 0.32 }).png().toBuffer();
await sharp(bg)
  .composite([{ input: await sharp(lockup).resize({ height: 460 }).png().toBuffer(), gravity: "center" }])
  .jpeg({ quality: 84 })
  .toFile(P("src/app/opengraph-image.jpg"));

console.log("brand assets written");
