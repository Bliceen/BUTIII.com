import { test } from "node:test";
import assert from "node:assert/strict";
import { glueWords } from "../src/motion/glue";

const words = (text: string, lang: string) =>
  glueWords([...new Intl.Segmenter(lang, { granularity: "word" }).segment(text)].map((s) => s.segment)).filter((p) => !/^\s+$/.test(p));

test("closing punctuation and symbols stay with the word before", () => {
  assert.deepEqual(words("Wild Yarsagumba, graded for trade.", "en"), ["Wild", "Yarsagumba,", "graded", "for", "trade."]);
  assert.deepEqual(words("A+ at the core.", "en"), ["A+", "at", "the", "core."]);
});

test("spaced punctuation keeps its space (no-break), never loses it", () => {
  assert.deepEqual(words("В основе — A+.", "ru"), ["В", "основе\u00a0—", "A+."]);
  assert.deepEqual(words("Changer de langue, actuelle : oui", "fr"), ["Changer", "de", "langue,", "actuelle\u00a0:", "oui"]);
});

test("opening marks join the word after", () => {
  assert.deepEqual(words("« oui » (test).", "fr"), ["«\u00a0oui\u00a0»", "(test)."]);
  assert.deepEqual(words("「冬虫夏草」の名前。", "ja"), ["「冬虫夏草」", "の", "名前。"]);
});

test("the pieces put back together are the original text", () => {
  for (const [t, l] of [
    ["В основе — A+.", "ru"],
    ["野生冬虫夏草，为贸易而分级。", "zh"],
    ["Ein Fund, den keine Farm hervorbringt.", "de"],
  ] as const) {
    const joined = glueWords([...new Intl.Segmenter(l, { granularity: "word" }).segment(t)].map((s) => s.segment)).join("");
    assert.equal(joined.replace(/\u00a0/g, " "), t);
  }
});
