import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { POST } from "../src/app/api/quote/route";
import { parseQuote, newRef } from "../src/lib/quote";
import { subject } from "../src/lib/leads";
import { COMPANY, TERMS, mailHref, whatsappHref } from "../src/content/company";
import { REGIONS, regionOptions } from "../src/content/regions";

const GOOD = { locale: "en", grade: "aPlus", quantity: "50", unit: "g", country: "VN", name: "Lan", company: "Acme", email: "Lan@Acme.vn" };
const form = (fields: Record<string, string>) => {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  return body;
};
const post = (fields: Record<string, string>, json = true, ip = "192.0.2.1") =>
  POST(
    new Request("http://localhost/api/quote", {
      method: "POST",
      body: form(fields),
      headers: { ...(json ? { Accept: "application/json" } : {}), "x-forwarded-for": ip },
    }),
  );

test("quote: a complete request parses, with normalised fields and a reference", () => {
  const r = parseQuote(form({ ...GOOD, extras: "documents" }));
  assert.ok(r.ok);
  assert.equal(r.fields.email, "lan@acme.vn");
  assert.equal(r.fields.quantity, "50 g");
  assert.equal(r.fields.grams, "50");
  assert.equal(r.fields.extras, "documents");
  assert.equal(r.fields.incoterm, "advise");
  assert.match(r.fields.ref, /^BQ-\d{6}-[2-9A-HJKMNP-Z]{4}$/);
});

test("quote: the 5 g minimum holds in grams and in kilograms", () => {
  assert.deepEqual(parseQuote(form({ ...GOOD, quantity: "4" })), { ok: false, invalid: ["quantity"] });
  assert.deepEqual(parseQuote(form({ ...GOOD, quantity: "0.004", unit: "kg" })), { ok: false, invalid: ["quantity"] });
  const kg = parseQuote(form({ ...GOOD, quantity: "0,5", unit: "kg" }));
  assert.ok(kg.ok && kg.fields.grams === "500" && kg.fields.quantity === "0.5 kg");
  assert.equal(TERMS.moqGrams, 5);
});

test("quote: missing details are named; a chat reply needs a number", () => {
  const r = parseQuote(form({ grade: "aPlus", quantity: "", country: "ZZ", email: "x", channel: "wechat" }));
  assert.ok(!r.ok);
  assert.deepEqual(r.invalid, ["quantity", "country", "name", "company", "email", "phone"]);
  assert.ok(parseQuote(form({ ...GOOD, channel: "whatsapp", phone: "+84 90 000 0000" })).ok);
});

test("quote: unknown choices fall back to safe values, never pass through", () => {
  const r = parseQuote(form({ ...GOOD, grade: "Z", unit: "lb", incoterm: "FOB", channel: "fax", extras: "<script>" }));
  assert.ok(r.ok);
  assert.equal(r.fields.grade, "aPlus");
  assert.equal(r.fields.incoterm, "advise");
  assert.equal(r.fields.channel, "email");
  assert.equal(r.fields.extras, "");
});

test("quote route: JSON answers carry the reference; no JS lands on the page anchor", async () => {
  const ok = await post(GOOD);
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.equal(body.result, "ok");
  assert.match(body.ref, /^BQ-/);
  const bad = await post({ ...GOOD, email: "nope" }, true, "192.0.2.2");
  assert.equal(bad.status, 422);
  assert.deepEqual((await bad.json()).invalid, ["email"]);
  const nojs = await post({ ...GOOD, locale: "ko" }, false, "192.0.2.3");
  assert.equal(nojs.status, 303);
  assert.match(nojs.headers.get("location") ?? "", /\/ko#quote-ok$/);
  const nojsBad = await post({ ...GOOD, locale: "th", country: "" }, false, "192.0.2.4");
  assert.match(nojsBad.headers.get("location") ?? "", /\/th#quote-invalid$/);
});

test("quote route: production without delivery says so and still gives the reference", async () => {
  const env = process.env as Record<string, string | undefined>;
  const prev = env.NODE_ENV;
  env.NODE_ENV = "production";
  try {
    const r = await post(GOOD, true, "192.0.2.5");
    assert.equal(r.status, 503);
    const body = await r.json();
    assert.equal(body.result, "unavailable");
    assert.match(body.ref, /^BQ-/);
    const nojs = await post(GOOD, false, "192.0.2.6");
    assert.match(nojs.headers.get("location") ?? "", /#quote-direct$/);
  } finally {
    env.NODE_ENV = prev;
  }
});

test("quote route: honeypot and rate limit", async () => {
  assert.equal((await post({ ...GOOD, website: "http://spam" }, true, "192.0.2.7")).status, 200);
  const codes: number[] = [];
  for (let i = 0; i < 8; i++) codes.push((await post(GOOD, true, "192.0.2.8")).status);
  assert.equal(codes.at(-1), 429);
});

test("quote: the owner's inbox subject reads at a glance", () => {
  const s = subject({ kind: "quote", locale: "vi", fields: { ref: "BQ-261219-ABCD", grade: "aPlus", quantity: "50 g", country: "VN", company: "Acme" } });
  assert.equal(s, "[BUTIII] Quote BQ-261219-ABCD · A+ · 50 g · VN · Acme");
});

test("company: contact links are well formed", () => {
  assert.equal(whatsappHref(), `https://wa.me/${COMPANY.phoneDigits}`);
  assert.match(whatsappHref("Hello & 你好"), /\?text=Hello%20%26%20%E4%BD%A0%E5%A5%BD$/);
  assert.equal(mailHref("Quote request", "a b"), `mailto:${COMPANY.email}?subject=Quote%20request&body=a%20b`);
  assert.equal(COMPANY.phoneDigits, COMPANY.phone.replace(/\D/g, ""));
  assert.match(newRef(new Date("2027-03-04T00:00:00Z")), /^BQ-270304-/);
});

test("regions: localised, main markets first, every code valid", () => {
  const { top, rest } = regionOptions("zh-CN");
  assert.deepEqual(
    top.map((r) => r.code),
    ["CN", "HK", "VN"],
  );
  assert.equal(new Set([...top, ...rest].map((r) => r.code)).size, REGIONS.length);
  assert.deepEqual(
    regionOptions("de").top.map((r) => r.code),
    ["CN", "HK", "VN", "DE"],
  );
  assert.ok(rest.every((r) => r.name && r.name !== r.code), "every region has a name");
});

test("messages: every locale has the whole quote form, with the same placeholders", () => {
  const flat = (o: object, p = ""): Record<string, string> =>
    Object.entries(o).reduce((acc, [k, v]) => (typeof v === "object" ? { ...acc, ...flat(v, `${p}${k}.`) } : { ...acc, [`${p}${k}`]: v }), {});
  const en = flat(JSON.parse(readFileSync("messages/en.json", "utf8")).rfq);
  const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const f of readdirSync("messages").filter((x) => x.endsWith(".json") && !x.startsWith("_"))) {
    const m = flat(JSON.parse(readFileSync(`messages/${f}`, "utf8")).rfq);
    for (const [k, v] of Object.entries(en)) {
      assert.ok(m[k], `${f}: rfq.${k}`);
      assert.equal(vars(m[k]), vars(v), `${f}: rfq.${k} placeholders`);
      assert.ok(!m[k].includes("'"), `${f}: rfq.${k} has a straight apostrophe (ICU escape)`);
    }
  }
});

test("lead email HTML escapes buyer input and keeps the WhatsApp link", async () => {
  const { emailHtml } = await import("../src/lib/leads");
  const html = emailHtml("quote · en", [["company", `<script>alert("x")</script> & Co`], ["notes", "line 1\nline 2"]], "https://wa.me/97798");
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&#60;script&#62;") && html.includes("&#38; Co"));
  assert.ok(html.includes("line 1<br>line 2"));
  assert.ok(html.includes('href="https://wa.me/97798"'));
});
