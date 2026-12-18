import { test } from "node:test";
import assert from "node:assert/strict";
import { keyed, lerp, monotone } from "../src/motion/spline";
import { PRODUCTS } from "../src/content/products";
import type { StageKey, StageLayer } from "../src/content/types";
import { SEQUENCES } from "../src/content/sequences.generated";

test("monotone spline hits every key and never overshoots", () => {
  const pts = [
    [0, 0],
    [0.12, 18],
    [0.26, 30],
    [0.42, 62],
    [1, 120],
  ] as const;
  const f = monotone(pts);
  for (const [x, y] of pts) assert.ok(Math.abs(f(x) - y) < 1e-9);
  let prev = -Infinity;
  for (let x = 0; x <= 1; x += 0.001) {
    const y = f(x);
    assert.ok(y >= prev - 1e-9, `decreased at ${x}`);
    assert.ok(y >= 0 && y <= 120);
    prev = y;
  }
});

test("flat segments stay flat (holds)", () => {
  const f = monotone([
    [0, 10],
    [0.5, 40],
    [1, 40],
  ]);
  for (let x = 0.5; x <= 1; x += 0.05) assert.equal(Math.round(f(x) * 1e6) / 1e6, 40);
});

test("keyed interpolation clamps at both ends", () => {
  const keys = [
    { at: 0.2, v: 1 },
    { at: 0.8, v: 3 },
  ];
  const mix = (a: { at: number; v: number }, b: { at: number; v: number }, t: number) => ({ at: lerp(a.at, b.at, t), v: lerp(a.v, b.v, t) });
  assert.equal(keyed(keys, 0, mix).v, 1);
  assert.equal(keyed(keys, 1, mix).v, 3);
  assert.ok(Math.abs(keyed(keys, 0.5, mix).v - 2) < 1e-9);
});

test("every product chapter stays inside its film and its keys are ordered", () => {
  for (const p of PRODUCTS) {
    if (p.status !== "live") continue;
    for (const c of p.chapters) {
      if (!c.layer) continue;
      const max = SEQUENCES[c.layer.sequence].frames - 1;
      for (const [x, f] of c.layer.travel) {
        assert.ok(x >= 0 && x <= 1, `${c.id} travel x`);
        assert.ok(f >= 0 && f <= max, `${c.id} frame ${f} > ${max}`);
      }
      for (const keys of [c.layer.desktop, c.layer.mobile]) {
        for (let i = 1; i < keys.length; i++) assert.ok(keys[i].at >= keys[i - 1].at, `${c.id} key order`);
      }
    }
  }
});

test("the object never jumps: chained chapters share their boundary key and frame", () => {
  for (const p of PRODUCTS) {
    if (p.status !== "live") continue;
    for (let i = 1; i < p.chapters.length; i++) {
      const a: StageLayer | undefined = p.chapters[i - 1].layer;
      const b: StageLayer | undefined = p.chapters[i].layer;
      if (!a || !b || a.sequence !== b.sequence) continue;
      const id: string = `${p.chapters[i - 1].id} -> ${p.chapters[i].id}`;
      assert.equal(a.travel.at(-1)![1], b.travel[0][1], `${id}: frame`);
      for (const side of ["desktop", "mobile"] as const) {
        const end: StageKey = a[side].at(-1)!;
        const start: StageKey = b[side][0];
        for (const k of ["x", "y", "scale"] as const) assert.equal(end[k], start[k], `${id} ${side}.${k}`);
      }
    }
  }
});

test("the object vanishes exactly into the map's hub cluster", () => {
  for (const p of PRODUCTS) {
    if (p.status !== "live") continue;
    for (const c of p.chapters) {
      if (c.scene?.type !== "map" || !c.layer) continue;
      for (const side of ["desktop", "mobile"] as const) {
        const keys: readonly StageKey[] = c.layer[side];
        const lastVisible: StageKey = [...keys].reverse().find((k) => (k.opacity ?? 1) > 0.5)!;
        const gone: StageKey = keys.find((k) => k.at > lastVisible.at)!;
        assert.deepEqual([lastVisible.x, lastVisible.y], [...c.scene.anchor[side]], `${c.id} ${side}: lands on the anchor`);
        assert.deepEqual([gone.x, gone.y], [...c.scene.anchor[side]], `${c.id} ${side}: fades on the anchor`);
      }
    }
  }
});

test("every scene photo and hub exists", async () => {
  const { PHOTOS } = await import("../src/content/photos.generated");
  const { NEPAL_MAP } = await import("../src/content/map.generated");
  for (const p of PRODUCTS) {
    if (p.status !== "live") continue;
    for (const c of p.chapters) {
      if (c.scene?.type === "flythrough") for (const pl of c.scene.plates) assert.ok(pl.photo in PHOTOS, pl.photo);
      if (c.scene?.type === "anatomy") {
        const [w0, w1] = c.scene.window;
        assert.ok(0 < w0 && w0 < w1 && w1 < 1, `${c.id} window`);
        for (const part of c.scene.parts) {
          assert.ok(part.photo in PHOTOS, part.photo);
          const [u0, v0, u1, v1] = part.box;
          assert.ok(0 <= u0 && u0 < u1 && u1 <= 1 && 0 <= v0 && v0 < v1 && v1 <= 1, `${part.id} box`);
          for (const [x, y] of [part.at, part.label]) assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1, `${part.id} point`);
        }
      }
      if (c.scene?.type === "map") {
        for (const h of c.scene.hubs) assert.ok(h in NEPAL_MAP.hubs, h);
        if (c.scene.backdrop) assert.ok(c.scene.backdrop in PHOTOS, c.scene.backdrop);
      }
    }
  }
});
