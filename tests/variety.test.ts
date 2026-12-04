import test from "node:test";
import assert from "node:assert/strict";
import { ICONS, LAYOUTS, lookAt } from "../src/lib/video/variety";
import { formatsFor, planWeek, topicFor } from "../src/lib/video/week";
import { iconNames } from "../src/lib/products/icons";
import { loadCorpus } from "../src/lib/content/pipeline";

test("neighbouring cards always differ in colour, layout and backdrop, over a year", () => {
  for (let c = 0; c < 365; c++) {
    const a = lookAt(c), b = lookAt(c + 1);
    assert.notEqual(a.theme, b.theme, `colour at ${c}`);
    assert.notEqual(a.style.layout, b.style.layout, `layout at ${c}`);
    assert.notEqual(a.style.backdrop, b.style.backdrop, `backdrop at ${c}`);
  }
});

test("the same colour, layout and backdrop do not return within 90 cards", () => {
  const key = (c: number) => { const l = lookAt(c); return `${l.theme}|${l.style.layout}|${l.style.backdrop}`; };
  for (let c = 0; c < 300; c++) for (let d = 1; d <= 90; d++) assert.notEqual(key(c), key(c + d), `${c} and ${c + d}`);
});

test("over 12 weeks every layout, colour and icon is used and typing speed varies", () => {
  const looks = Array.from({ length: 84 }, (_, c) => lookAt(c));
  assert.equal(new Set(looks.map((l) => l.theme)).size, 8);
  assert.equal(new Set(looks.map((l) => l.style.layout)).size, LAYOUTS.length);
  assert.ok(new Set(looks.map((l) => l.style.icon)).size >= 8);
  assert.ok(new Set(looks.map((l) => l.style.cps)).size >= 4);
});

test("every icon the cards use exists in Lucide", () => {
  const have = new Set(iconNames());
  for (const i of ICONS) assert.ok(have.has(i), i);
});

test("a week uses different formats on neighbouring days and never reuses a line", () => {
  const pool = loadCorpus().filter((i) => i.source !== "legacy");
  const w = planWeek(pool, [], 7, 0);
  assert.equal(w.length, 7);
  for (let i = 1; i < w.length; i++) assert.notEqual(w[i].item.format, w[i - 1].item.format);
  assert.equal(new Set(w.map((p) => p.item.id)).size, 7);
});

test("lines used before are not picked again, and the plan stops rather than repeating", () => {
  const pool = loadCorpus().filter((i) => i.source !== "legacy" && i.format === "checkin");
  const used = pool.map((i) => i.lines.join(" "));
  assert.equal(planWeek(pool, used, 7, 0).length, 0);
});

test("topics change from week to week", () => {
  assert.notEqual(topicFor(0), topicFor(7));
  assert.equal(topicFor(0), topicFor(6));
  assert.equal(formatsFor(7, 0).length, 7);
});
