import type { Item } from "../src/lib/content/schema";
import test from "node:test";
import assert from "node:assert/strict";
import { ICONS, LAYOUTS, lookAt } from "../src/lib/video/variety";
import { formatsFor, planWeek, topicFor } from "../src/lib/video/week";
import { iconNames } from "../src/lib/products/icons";
import { loadCorpus } from "../src/lib/content/pipeline";

test("plain cards: neighbours always differ in colour, every colour is used, nothing else is decorated", () => {
  for (let c = 0; c < 365; c++) assert.notEqual(lookAt(c).theme, lookAt(c + 1).theme, `colour at ${c}`);
  const looks = Array.from({ length: 84 }, (_, c) => lookAt(c));
  assert.equal(new Set(looks.map((l) => l.theme)).size, 8);
  assert.ok(looks.every((l) => l.style.layout === "left" && l.style.backdrop === "plain" && !l.style.icon), "no icons, backdrops or other layouts");
  assert.ok(new Set(looks.map((l) => l.style.cps)).size >= 4, "typing speed still varies");
});

test("every icon the cards use exists in Lucide", () => {
  const have = new Set(iconNames());
  for (const i of ICONS) assert.ok(have.has(i), i);
});

test("a week uses different formats on neighbouring days and never reuses a line", () => {
  const pool = loadCorpus().filter((i) => i.source !== "legacy");
  const w = planWeek(pool, [], [], 7, 0);
  assert.equal(w.length, 7);
  for (let i = 1; i < w.length; i++) assert.notEqual(w[i].item.format, w[i - 1].item.format);
  assert.equal(new Set(w.map((p) => p.item.id)).size, 7);
});

test("lines used before are not picked again, and the plan stops rather than repeating", () => {
  const pool = loadCorpus().filter((i) => i.source !== "legacy" && i.format === "checkin");
  const used = pool.map((i) => i.lines.join(" "));
  assert.equal(planWeek(pool, used, [], 7, 0).length, 0);
});

test("topics change from week to week", () => {
  assert.notEqual(topicFor(0), topicFor(7));
  assert.equal(topicFor(0), topicFor(6));
  assert.equal(formatsFor(7, 0).length, 7);
});

import { nearDuplicate, wordDistance, longestRun } from "../src/lib/content/dedupe";
test("the same line with one or two words changed counts as a duplicate", () => {
  assert.equal(wordDistance("I let today be ordinary.", "I let today be quiet."), 1);
  assert.ok(nearDuplicate("I let today be ordinary.", "I let today be quiet."));
  assert.ok(nearDuplicate("Start again quietly. Nobody needs the announcement.", "Start again quietly. Nobody needs the fanfare."));
  assert.ok(nearDuplicate("Some days, getting dressed is the whole victory.", "Some mornings, getting dressed is the whole victory."));
  assert.ok(nearDuplicate("The kindest thing you did today might be invisible.", "The kindest thing you did this week might be invisible."));
});
test("four words in a row, or the same opening, counts too", () => {
  assert.equal(longestRun("you are allowed to rest", "I know you are allowed to stop"), 4);
  assert.ok(!nearDuplicate("What you needed then is not what you need now.", "Rest is not what you do when everything is finished."), "shared filler words alone are not a copy");
  assert.ok(nearDuplicate("Rest is part of the work, not a reward for it.", "Nobody earns rest. Rest is part of the work."));
  assert.ok(nearDuplicate("Peace can feel boring at first. Stay a while.", "Peace can feel boring when you are used to noise."));
});
test("different ideas, and a different ending to a common opening, are fine", () => {
  assert.ok(!nearDuplicate("Some days, getting dressed is the whole victory.", "The door you closed gently is still closed."));
  assert.ok(!nearDuplicate("I am allowed to rest on a Tuesday afternoon.", "I am allowed to begin without being ready."));
  assert.ok(!nearDuplicate("What am I tired of explaining?", "Where in my day do I feel most like myself?"));
});
test("a week never has two lines with the same opening, and recent lines block close copies", () => {
  const pool = loadCorpus().filter((i) => i.source !== "legacy");
  const w = planWeek(pool, [], [], 7, 0).map((p) => p.item.lines.join(" ").toLowerCase().split(/\s+/).slice(0, 2).join(" "));
  assert.equal(new Set(w).size, w.length);
  const recent = ["Some days, getting dressed is the whole victory."];
  const planned = planWeek([{ id: "x", format: "quote", lines: ["Some mornings, getting dressed is the whole victory."], source: "hand" }], recent, [], 1, 0);
  assert.equal(planned.length, 0);
});

import { bankable, judge as judgeFn } from "../src/lib/content/pipeline";
test("near copies are banked for later; rule breakers are not", () => {
  const mk = (l: string): Item => ({ id: l, format: "quote", lines: [l], source: "model" });
  const j = judgeFn([mk("Some mornings, getting dressed is the whole victory."), mk("Healing is a journey, always."), mk("A brand new thought about doors.")], [], ["Some days, getting dressed is the whole victory."]);
  const banked = bankable(j).map((i) => i.lines[0]);
  assert.deepEqual(banked, ["Some mornings, getting dressed is the whole victory."]);   // too close: kept for later
  assert.ok(!banked.includes("Healing is a journey, always."));                           // cliche: gone for good
});
test("a banked line comes back when the window has moved on", () => {
  const held: Item = { id: "h", format: "quote", lines: ["Some mornings, getting dressed is the whole victory."], source: "model" };
  assert.equal(planWeek([held], ["Some days, getting dressed is the whole victory."], [], 1, 0).length, 0);   // still too close
  assert.equal(planWeek([held], [], ["Some days, getting dressed is the whole victory."], 1, 0).length, 1);  // older than the window: fine
});

import { introAlphas } from "../src/lib/video/typed-card";
test("frame 0 is the finished card (it becomes the Instagram grid thumbnail), then it fades to blank before typing", () => {
  const a = introAlphas();
  assert.equal(a[0], 1, "first frame fully visible");
  for (let i = 1; i < a.length; i++) assert.ok(a[i] <= a[i - 1], "never gets brighter again");
  assert.equal(a.at(-1), 0, "ends blank so the typing starts clean");
  assert.ok(a.length <= 24, "under a second");
  assert.ok(a.filter((x) => x === 1).length >= 6, "held long enough to read at a glance");
});
