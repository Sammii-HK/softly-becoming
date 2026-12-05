import test from "node:test";
import assert from "node:assert/strict";
import { fitSize, plan, widthOf, wrapLines, FPS } from "../src/lib/video/typed-card";

test("wrapped lines never exceed the width and keep every word", () => {
  const s = "Rest is not what you do when everything is finished. It is how things get finished.";
  const lines = wrapLines(s, 860, 80);
  for (const l of lines) assert.ok(widthOf(l, 80) <= 860, l);
  assert.equal(lines.join(" "), s);
});

test("long text shrinks to fit seven lines or fewer; short text stays large", () => {
  assert.ok(fitSize("Rest is not what you do when everything is finished. It is how things get finished.").lines.length <= 7);
  assert.equal(fitSize("I have room in this day.").size, 116);
});

test("typing plan: starts blank, never goes backwards, ends fully visible with a hold", () => {
  const s = "I let today be ordinary.";
  const p = plan(s.length, s);
  assert.equal(p.typedAt[0], 0);
  for (let i = 1; i < p.typedAt.length; i++) assert.ok(p.typedAt[i] >= p.typedAt[i - 1]);
  assert.equal(p.typedAt.at(-1), s.length);
  assert.ok(p.typedAt.filter((n) => n === s.length).length >= 2 * FPS, "holds for at least two seconds");
  assert.ok(p.totalFrames / FPS < 20, "under 20 seconds");
});
