import test from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { loadCorpus } from "../src/lib/content/pipeline";
import { renderAffirmationDeck } from "../src/lib/products/deck";
import { renderPromptPack } from "../src/lib/products/promptpack";
import { renderTracker } from "../src/lib/products/tracker";
import { renderDailyPad } from "../src/lib/products/daily";
import { clean } from "../src/lib/products/kit";
import { PHONE, renderWallpaper } from "../src/lib/products/wallpaper";

const items = loadCorpus().filter((i) => i.source !== "legacy");
const affirmations = items.filter((i) => i.format === "affirmation");
const pages = async (b: Uint8Array) => (await PDFDocument.load(b)).getPageCount();

test("range content is enough for the products", () => {
  assert.ok(affirmations.length >= 32);
  for (const th of ["rebuilding", "self_trust", "letting_go"]) assert.ok(items.filter((i) => i.format === "prompt" && i.theme === th).length >= 24, th);
});

test("deck: cover, how to, one sheet per eight cards, one back sheet", async () => {
  assert.equal(await pages(await renderAffirmationDeck(affirmations.slice(0, 32))), 2 + 4 + 1);
  assert.equal(await pages(await renderAffirmationDeck(affirmations.slice(0, 9))), 2 + 2 + 1);
});

test("prompt pack: cover, how to, one page per prompt", async () => {
  const prompts = items.filter((i) => i.format === "prompt" && i.theme === "rebuilding").slice(0, 24);
  assert.equal(await pages(await renderPromptPack(prompts, { title: "T", subtitle: "S", theme: "lavender", intro: ["x"] })), 2 + 24);
});

test("tracker is a single page", async () => assert.equal(await pages(await renderTracker()), 1));

test("every item in the range can be drawn with the standard PDF fonts", () => {
  for (const i of items) assert.equal(clean(i.lines.join(" ")).length > 0, true, i.id);
  assert.equal(clean("don’t “stop” — now"), "don't \"stop\" , now");
});

test("wallpaper is a phone sized PNG", async () => {
  const png = await renderWallpaper("I let today be ordinary.", "teal");
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.equal(png.readUInt32BE(16), PHONE.w);
  assert.equal(png.readUInt32BE(20), PHONE.h);
});

test("daily pad: a cover and one page per day, questions rotate", async () => {
  const qs = items.filter((i) => i.format === "question");
  assert.ok(qs.length >= 18);
  assert.equal(await pages(await renderDailyPad(qs, 31)), 32);
  assert.equal(await pages(await renderDailyPad(qs, 7)), 8);
});

import { renderGoodNotesJournal, SECTIONS } from "../src/lib/products/digital";
import { iconNames } from "../src/lib/products/icons";
import { PDFArray, PDFDict, PDFName, PDFRef } from "pdf-lib";

const promptsBy = (th: string) => items.filter((i) => i.format === "prompt" && i.theme === th);

test("GoodNotes journal: 84 pages, every page has working tab links", async () => {
  const bytes = await renderGoodNotesJournal(items.filter((i) => i.format === "question"), { rebuilding: promptsBy("rebuilding"), self_trust: promptsBy("self_trust"), letting_go: promptsBy("letting_go") });
  const doc = await PDFDocument.load(bytes);
  assert.equal(doc.getPageCount(), 1 + 1 + 31 + 36 + 1 + 4 + 10);
  const refs = new Set(doc.getPages().map((p) => p.ref.tag));
  let links = 0;
  doc.getPages().forEach((page, i) => {
    const annots = page.node.Annots();
    if (i === 0) { assert.equal(annots?.size(), 1, "cover is one big link to Home"); }
    else assert.ok((annots?.size() ?? 0) >= SECTIONS.length, `page ${i + 1} has the tab bar links`);
    for (let k = 0; k < (annots?.size() ?? 0); k++) {
      const a = annots!.lookup(k, PDFDict);
      const dest = a.lookup(PDFName.of("Dest"), PDFArray);
      const target = dest.get(0) as PDFRef;
      assert.ok(refs.has(target.tag), `page ${i + 1} link ${k} points at a real page`);
      links++;
    }
  });
  assert.ok(links > 84 * 5);
});

test("Lucide icons used by the products exist", () => {
  const have = new Set(iconNames());
  for (const n of ["House", "Sunrise", "NotebookPen", "ListChecks", "Heart", "Pencil", "Moon", "Leaf"]) assert.ok(have.has(n), n);
});
