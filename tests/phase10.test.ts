import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { FAQ, FAQ_CATS } from "../src/content/faq";
import { PRIVACY, TERMS_DOC } from "../src/content/legal";
import { COMPANY, SOCIAL, TERMS } from "../src/content/company";
import { INCOTERMS, parseQuote } from "../src/lib/quote";
import sitemap from "../src/app/sitemap";

type Tree = Record<string, unknown>;
const locales = readdirSync("messages").filter((f) => f.endsWith(".json") && !f.startsWith("_"));
const load = (f: string) => JSON.parse(readFileSync(`messages/${f}`, "utf8")) as Tree;
const at = (o: Tree, path: string) => path.split(".").reduce<unknown>((x, k) => (x as Tree | undefined)?.[k], o);

test("every FAQ question has its question, answer and (only where wired) action in all 12 languages", () => {
  assert.equal(locales.length, 12);
  for (const f of locales) {
    const m = load(f);
    for (const c of ["all", ...FAQ_CATS]) assert.ok(at(m, `faq.cats.${c}`), `${f} faq.cats.${c}`);
    for (const item of FAQ) {
      assert.ok(at(m, `faq.items.${item.id}.q`), `${f} ${item.id}.q`);
      assert.ok(at(m, `faq.items.${item.id}.a`), `${f} ${item.id}.a`);
      assert.equal(Boolean(at(m, `faq.items.${item.id}.action`)), Boolean(item.action), `${f} ${item.id}.action`);
    }
    assert.ok(at(m, "products.yarsa.chapters.faq.title"), `${f} faq chapter`);
  }
});

test("FAQ answers make no health claims and carry no straight apostrophes (ICU)", () => {
  const en = load("en.json");
  const risky = /\b(cure|cures|treat|treats|treatment|heal|boost|immun\w*|stamina|libido|anti-?cancer|prevent\w*|aphrodisiac)\b/i;
  for (const item of FAQ) {
    const a = String(at(en, `faq.items.${item.id}.a`));
    if (item.id !== "claims") assert.doesNotMatch(a, risky, item.id);
  }
  for (const f of locales) {
    const faq = JSON.stringify(at(load(f), "faq"));
    assert.ok(!faq.includes("'"), `${f} faq has a straight apostrophe`);
  }
});

test("dispatch wording: by air from Nepal within the owner's lead time", () => {
  const en = load("en.json");
  assert.match(String(at(en, "rfq.terms.leadValue")), /air from Nepal/);
  assert.match(String(at(en, "rfq.needByHint")), /\{days\}/);
  assert.equal(TERMS.leadDays, 7);
  assert.equal(TERMS.mode, "air");
});

test("air freight only: Incoterms offered are the any-mode rules, DDP falls back to advise", () => {
  assert.deepEqual([...INCOTERMS], ["advise", "EXW", "FCA", "CPT", "CIP", "DAP"]);
  const body = new FormData();
  for (const [k, v] of Object.entries({ grade: "aPlus", quantity: "50", unit: "g", country: "VN", name: "Lan", company: "Acme", email: "a@b.vn", incoterm: "DDP" })) body.set(k, v);
  const r = parseQuote(body);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.fields.incoterm, "advise");
  for (const f of locales) for (const x of INCOTERMS) assert.ok(at(load(f), `rfq.incoterms.${x}`), `${f} rfq.incoterms.${x}`);
});

test("legal pages: summaries in every language, full text names the company and states only given terms", () => {
  for (const f of locales) {
    const m = load(f);
    for (const kind of ["privacy", "terms"]) {
      assert.ok(at(m, `legal.${kind}.title`), `${f} ${kind}.title`);
      for (let n = 1; n <= 5; n++) assert.ok(at(m, `legal.${kind}.p${n}`), `${f} ${kind}.p${n}`);
    }
  }
  const privacy = JSON.stringify(PRIVACY);
  const terms = JSON.stringify(TERMS_DOC);
  for (const text of [privacy, terms]) {
    assert.ok(text.includes(COMPANY.legalName));
    assert.ok(!/CONFIRM WITH OWNER|OWNER UPDATE|TODO/.test(text), "no internal notes in public text");
  }
  assert.ok(privacy.includes(COMPANY.email));
  assert.ok(terms.includes(`${TERMS.advancePct}% in advance`));
  assert.ok(terms.includes(`within ${TERMS.leadDays} days of order confirmation`));
  assert.ok(terms.includes(`${TERMS.moqGrams} g`));
});

test("footer facts: head office given, registration and social links still pending (owner updates)", () => {
  assert.deepEqual(COMPANY.office, { locality: "Ghattekulo", city: "Kathmandu" });
  assert.equal(COMPANY.registrationNo, null);
  assert.ok(SOCIAL.length >= 4);
  for (const s of SOCIAL) assert.ok(s.href === null || /^https:\/\//.test(s.href), s.id);
  for (const f of locales) assert.match(String(at(load(f), "footer.address")), /Ghattekulo/, f);
});

test("sitemap lists the journey and both legal pages in all 12 languages", () => {
  const urls = sitemap().map((e) => e.url);
  assert.equal(urls.length, 36);
  assert.ok(urls.some((u) => u.endsWith("/de/privacy")));
  assert.ok(urls.some((u) => u.endsWith("/zh-HK/terms")));
});
