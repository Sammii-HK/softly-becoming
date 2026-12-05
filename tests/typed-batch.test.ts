import test from "node:test";
import assert from "node:assert/strict";
import { planBatch } from "../src/lib/video/batch";
import { loadCorpus } from "../src/lib/content/pipeline";

const hand = () => loadCorpus().filter((i) => i.source === "hand");

test("a week: formats take turns, colours never repeat back to back, no item twice", () => {
  const s = planBatch(hand(), 7);
  assert.equal(s.length, 7);
  for (let i = 1; i < s.length; i++) {
    assert.notEqual(s[i].item.format, s[i - 1].item.format);
    assert.notEqual(s[i].theme, s[i - 1].theme);
  }
  assert.equal(new Set(s.map((x) => x.item.id)).size, 7);
});

test("runs out gracefully when there is not enough content", () => {
  assert.equal(planBatch(hand().slice(0, 3), 7).length, 3);
});

test("a single colour is allowed, a list rotates", () => {
  assert.deepEqual(planBatch(hand(), 3, ["teal"]).map((x) => x.theme), ["teal", "teal", "teal"]);
  assert.deepEqual(planBatch(hand(), 4, ["blush", "teal"]).map((x) => x.theme), ["blush", "teal", "blush", "teal"]);
});
