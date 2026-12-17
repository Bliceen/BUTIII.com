#!/usr/bin/env node
/**
 * Every locale must have exactly the keys of en.json, and keep every ICU
 * placeholder ({name}, {percent} ...). Runs before build; fails loudly.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const DIR = path.resolve(import.meta.dirname, "../messages");
const flat = (o, p = "") =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${p}${k}.`) : [[`${p}${k}`, String(v)]]));
const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

const en = new Map(flat(JSON.parse(readFileSync(path.join(DIR, "en.json"), "utf8"))));
let failed = false;
for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json") && !f.startsWith("_") && f !== "en.json")) {
  const m = new Map(flat(JSON.parse(readFileSync(path.join(DIR, file), "utf8"))));
  const missing = [...en.keys()].filter((k) => !m.has(k));
  const extra = [...m.keys()].filter((k) => !en.has(k));
  const badVars = [...en.keys()].filter((k) => m.has(k) && vars(en.get(k)) !== vars(m.get(k)));
  const status = missing.length || extra.length || badVars.length ? "FAIL" : "ok";
  if (status === "FAIL") failed = true;
  console.log(`${status.padEnd(4)} ${file.padEnd(11)} ${m.size}/${en.size} keys`);
  for (const k of missing) console.log(`     missing  ${k}`);
  for (const k of extra) console.log(`     extra    ${k}`);
  for (const k of badVars) console.log(`     vars     ${k}  (en: {${vars(en.get(k))}})`);
}
process.exit(failed ? 1 : 0);
