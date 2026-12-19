#!/usr/bin/env node
/**
 * Hub map: Nepal provinces + districts -> simplified SVG paths.
 *
 *   assets-src/geo/*.geojson  (geoJSON-Nepal by Saugat Acharya, MIT licence;
 *                              fetched from raw.githubusercontent.com if missing)
 *   -> src/content/map.generated.ts
 *
 * Projection: equirectangular, x scaled by cos(28.3°), 1000 units wide.
 * Re-run: npm run map
 */
import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "assets-src/geo");
const REPO = "https://raw.githubusercontent.com/mesaugat/geoJSON-Nepal/master/";
const FILES = ["nepal-districts.geojson", "nepal-states.geojson", "nepal-district-headquarters.geojson"];

await mkdir(SRC, { recursive: true });
for (const f of FILES) {
  if (existsSync(path.join(SRC, f))) continue;
  const res = await fetch(REPO + f);
  if (!res.ok) throw new Error(`fetch ${f}: ${res.status}`);
  await writeFile(path.join(SRC, f), Buffer.from(await res.arrayBuffer()));
}
const load = async (f) => JSON.parse(await readFile(path.join(SRC, f), "utf8"));
const [districts, states, hqs] = await Promise.all(FILES.map(load));

// Hub districts and the provinces they sit in (ADM1 6 = Karnali, 7 = Sudurpashchim).
const HUBS = { dolpa: "DOLPA", jumla: "JUMLA", bajhang: "BAJHANG", darchula: "DARCHULA" };
const PROVINCES = { karnali: "6", sudurpashchim: "7" };

// ---- projection -----------------------------------------------------------
const rings = (g) => (g.type === "Polygon" ? g.coordinates : g.coordinates.flat());
let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
for (const f of states.features)
  for (const r of rings(f.geometry))
    for (const [lon, lat] of r) {
      minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
    }
const COS = Math.cos((28.3 * Math.PI) / 180);
const PAD = 8;
const k = (1000 - PAD * 2) / ((maxLon - minLon) * COS);
const W = 1000;
const H = Math.round((maxLat - minLat) * k + PAD * 2);
const proj = ([lon, lat]) => [PAD + (lon - minLon) * COS * k, PAD + (maxLat - lat) * k];

// ---- simplification (Douglas–Peucker in projected units) -------------------
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    let max = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// Closed rings start and end on the same point: split at the farthest vertex first.
function simplifyRing(pts, tol) {
  let far = 0, best = -1;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]);
    if (d > best) { best = d; far = i; }
  }
  return [...dp(pts.slice(0, far + 1), tol).slice(0, -1), ...dp(pts.slice(far), tol)];
}
const r1 = (n) => Math.round(n * 10) / 10;
function toPath(geom, tol) {
  return rings(geom)
    .map((ring) => simplifyRing(ring.map(proj), tol))
    .filter((r) => r.length > 3)
    .map((r) => "M" + r.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L") + "Z")
    .join("");
}
function centroid(geom) {
  // Area-weighted centroid of the largest ring (good enough for label anchors).
  const ring = rings(geom).map((r) => r.map(proj)).sort((a, b) => b.length - a.length)[0];
  let A = 0, cx = 0, cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const c = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    A += c; cx += (ring[j][0] + ring[i][0]) * c; cy += (ring[j][1] + ring[i][1]) * c;
  }
  return [r1(cx / (3 * A)), r1(cy / (3 * A))];
}
function inside([x, y], geom) {
  let hit = false;
  for (const ring of rings(geom).map((r) => r.map(proj)))
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
  return hit;
}

// ---- build ----------------------------------------------------------------
const provinces = {};
let otherProvinces = "";
for (const f of states.features) {
  const id = Object.entries(PROVINCES).find(([, v]) => v === f.properties.ADM1_EN)?.[0];
  const d = toPath(f.geometry, 0.7);
  if (id) provinces[id] = { d, c: centroid(f.geometry) };
  else otherProvinces += d;
}
const westGeoms = Object.values(PROVINCES).map((v) => states.features.find((f) => f.properties.ADM1_EN === v).geometry);

const hubs = {};
let westDistricts = "";
for (const f of districts.features) {
  const name = f.properties.DISTRICT;
  const c = centroid(f.geometry);
  const hub = Object.entries(HUBS).find(([, v]) => v === name)?.[0];
  if (hub) hubs[hub] = { d: toPath(f.geometry, 0.5), c };
  else if (westGeoms.some((g) => inside(c, g))) westDistricts += toPath(f.geometry, 0.6);
}
for (const id of Object.keys(HUBS)) if (!hubs[id]) throw new Error(`district missing: ${id}`);

const hubPts = Object.values(hubs).map((h) => h.c);
const cluster = [r1(hubPts.reduce((s, p) => s + p[0], 0) / 4), r1(hubPts.reduce((s, p) => s + p[1], 0) / 4)];
const ktm = hqs.features.find((f) => f.properties.HQ_NAME === "Kathmandu").geometry.coordinates;

// Small insets (fly-through, sourcing) draw the far west at ~0.5 px per unit: a coarser
// outline, so the page does not carry the full-detail paths three times.
const ri = (n) => Math.round(n);
function toPathCoarse(geom, tol) {
  return rings(geom)
    .map((ring) => simplifyRing(ring.map(proj), tol))
    .filter((r) => r.length > 3)
    .map((r) => "M" + r.map(([x, y]) => `${ri(x)} ${ri(y)}`).join("L") + "Z")
    .join("");
}
const inset = { provinces: {}, westDistricts: "", hubs: {} };
for (const f of states.features) {
  const id = Object.entries(PROVINCES).find(([, v]) => v === f.properties.ADM1_EN)?.[0];
  if (id) inset.provinces[id] = toPathCoarse(f.geometry, 1.6);
}
for (const f of districts.features) {
  const name = f.properties.DISTRICT;
  const hub = Object.entries(HUBS).find(([, v]) => v === name)?.[0];
  if (hub) inset.hubs[hub] = toPathCoarse(f.geometry, 1.2);
  else if (westGeoms.some((g) => inside(centroid(f.geometry), g))) inset.westDistricts += toPathCoarse(f.geometry, 1.6);
}

const out = {
  viewBox: [W, H],
  inset,
  provinces,
  otherProvinces,
  westDistricts,
  hubs,
  cluster,
  kathmandu: proj(ktm).map(r1),
};
await writeFile(
  path.join(ROOT, "src/content/map.generated.ts"),
  `// Generated by scripts/build-map.mjs from geoJSON-Nepal (c) Saugat Acharya, MIT licence. Do not edit by hand.\n\n` +
    `export const NEPAL_MAP = ${JSON.stringify(out)} as const;\n\nexport type HubId = keyof typeof NEPAL_MAP.hubs;\n`,
);
const bytes = JSON.stringify(out).length;
console.log(`map: ${W}x${H}, ${(bytes / 1024).toFixed(1)} KB, cluster ${cluster}, hubs ${Object.keys(hubs).join(", ")}`);
