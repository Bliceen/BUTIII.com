import { test } from "node:test";
import assert from "node:assert/strict";
import { FEATURED } from "../src/content/products";
import { PHOTOS } from "../src/content/photos.generated";
import { NEPAL_MAP } from "../src/content/map.generated";
import en from "../messages/en.json";

const chapters = FEATURED.chapters;
// The product's namespace is a dotted path ("products.yarsa").
const ns = FEATURED.messages.split(".").reduce<Record<string, unknown>>((o, k) => o[k] as Record<string, unknown>, en as unknown as Record<string, unknown>);
const chapterMsgs = ns.chapters as Record<string, Record<string, unknown>>;

test("every sourcing hub has a photo and a mapped district", () => {
  const arc = chapters.flatMap((c) => (c.scene?.type === "arc" ? c.scene.hubs : []));
  assert.equal(arc.length, 4);
  for (const { hub, photo } of arc) {
    assert.ok(PHOTOS[photo], `photo ${photo}`);
    assert.ok(NEPAL_MAP.hubs[hub], `hub ${hub}`);
  }
  // Owner: the temple (chorten) photo is Dolpa.
  assert.equal(arc.find((h) => h.hub === "dolpa")?.photo, "chorten-valley");
});

test("every process step has a photo and all four strings", () => {
  const process = chapters.find((c) => c.kind === "timeline");
  assert.ok(process?.steps?.length);
  const text = chapterMsgs[process.id].steps as Record<string, Record<string, string>>;
  for (const s of process.steps) {
    assert.ok(PHOTOS[s.photo], `photo ${s.photo}`);
    for (const key of ["title", "chip", "text", "alt"]) assert.ok(text[s.id]?.[key], `${s.id}.${key}`);
  }
});

test("anatomy extras point at existing photos", () => {
  for (const c of chapters) {
    if (c.scene?.type !== "anatomy") continue;
    for (const x of c.scene.extras ?? []) assert.ok(PHOTOS[x.photo], x.photo);
  }
});

test("grades: packaging is 'agreed on quotation' and every card string exists", () => {
  const grades = chapterMsgs.grades as Record<string, Record<string, unknown>>;
  const cards = grades.cards as Record<string, Record<string, string> | string>;
  for (const key of ["sample", "packing", "facts", "index"]) assert.ok(cards[key], `cards.${key}`);
  assert.ok((grades.table as Record<string, string>).onQuote);
  const packaging = FEATURED.specs.find((s) => s.key === "packaging");
  assert.equal(packaging?.status, "confirmed");
  // The grades chapter carries no film layer: the cards are its picture.
  assert.equal(chapters.find((c) => c.id === "grades")?.layer, undefined);
});

test("trust: every named document has a name and an issuer; figures are the owner's", () => {
  const trust = chapters.find((c) => c.kind === "trust");
  assert.ok(trust?.documents?.length);
  const msgs = chapterMsgs[trust.id] as Record<string, Record<string, Record<string, string>>>;
  for (const { group, docs } of trust.documents) {
    assert.ok(msgs.groups[group], `group ${group}`);
    for (const id of docs) for (const key of ["name", "issuer"]) assert.ok(msgs.docs[id]?.[key], `${id}.${key}`);
  }
  // Owner: 6+ years trading. Four collection districts. 5 g paid sample.
  assert.deepEqual(
    trust.stats?.map((s) => [s.id, s.value, s.suffix ?? ""]),
    [
      ["years", 6, "+"],
      ["districts", 4, ""],
      ["sample", 5, " g"],
    ],
  );
  // No CITES paper: the species is not CITES-listed, so naming one would be a false claim.
  assert.ok(!JSON.stringify(msgs.docs).includes("CITES"));
});

test("quote intent: every card's request has a name at the form", () => {
  const intent = (chapterMsgs.quote as Record<string, Record<string, string>>).intent;
  for (const key of ["label", "clear", "aPlus", "a", "sample", "packing", "documents"]) assert.ok(intent[key], key);
});
