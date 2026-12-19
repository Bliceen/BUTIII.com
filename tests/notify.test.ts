import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { POST } from "../src/app/api/notify/route";
import { isEmail } from "../src/lib/leads";

const post = (fields: Record<string, string>, json = true, ip = "203.0.113.1") => {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  return POST(
    new Request("http://localhost/api/notify", {
      method: "POST",
      body,
      headers: { ...(json ? { Accept: "application/json" } : {}), "x-forwarded-for": ip },
    }),
  );
};

test("notify: rejects a bad address, accepts a good one (development delivery)", async () => {
  const bad = await post({ email: "not-an-email", interest: "buzz", locale: "en" });
  assert.equal(bad.status, 422);
  assert.deepEqual(await bad.json(), { result: "invalid" });
  const good = await post({ email: "Buyer@Example.com", interest: "buzz", locale: "zh-CN" }, true, "203.0.113.2");
  assert.equal(good.status, 200);
});

test("notify: bots filling the honeypot get a quiet success", async () => {
  const r = await post({ email: "x@y.co", website: "spam", locale: "en" }, true, "203.0.113.3");
  assert.equal(r.status, 200);
});

test("notify: without JS the browser is sent back to the page anchor", async () => {
  const r = await post({ email: "a@b.co", interest: "all", locale: "vi" }, false, "203.0.113.4");
  assert.equal(r.status, 303);
  assert.match(r.headers.get("location") ?? "", /\/vi#notify-ok$/);
  const e = await post({ email: "nope", locale: "ja" }, false, "203.0.113.5");
  assert.match(e.headers.get("location") ?? "", /\/ja#notify-error$/);
});

test("notify: production with no delivery configured never claims success", async () => {
  const env = process.env as Record<string, string | undefined>;
  const prev = env.NODE_ENV;
  env.NODE_ENV = "production";
  try {
    const r = await post({ email: "a@b.co", interest: "all", locale: "en" }, true, "203.0.113.6");
    assert.equal(r.status, 503);
    assert.deepEqual(await r.json(), { result: "unavailable" });
  } finally {
    env.NODE_ENV = prev;
  }
});

test("notify: rate limit per address", async () => {
  const codes: number[] = [];
  for (let i = 0; i < 7; i++) codes.push((await post({ email: `a${i}@b.co`, locale: "en" }, true, "198.51.100.9")).status);
  assert.equal(codes.at(-1), 429);
});

test("email check", () => {
  for (const ok of ["a@b.co", "first.last+tag@sub.example.com.cn"]) assert.ok(isEmail(ok), ok);
  for (const no of ["", "a@b", "a b@c.com", "<a@b.com>", "a@b.c"]) assert.ok(!isEmail(no), no);
});

test("No. 02's species never reaches the page: only its code name", () => {
  for (const f of readdirSync("messages").filter((x) => x.endsWith(".json") && !x.startsWith("_"))) {
    const text = readFileSync(`messages/${f}`, "utf8");
    assert.ok(!/acmella|spilanthes/i.test(text), f);
    assert.equal(JSON.parse(text).products.next02.name, "Buzz Button", f);
  }
});
