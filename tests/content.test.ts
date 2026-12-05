import test from "node:test";
import assert from "node:assert/strict";
import { checkItem, specificity } from "../src/lib/content/rules";
import { similarity } from "../src/lib/content/dedupe";
import { judge, loadCorpus, shortlist, buildPrompt, normaliseModelOutput } from "../src/lib/content/pipeline";
import { contactSheet } from "../src/lib/content/sheet";
import type { Item } from "../src/lib/content/schema";

const q = (lines: string[], format: Item["format"] = "quote"): Item => ({ id: "t", format, lines, source: "model" });

test("every hand-written seed item passes the rules and nothing repeats the old pools", () => {
  const corpus = loadCorpus();
  const hand = corpus.filter((i) => i.source === "hand");
  assert.ok(hand.length >= 60);
  const bad = judge(hand, corpus.filter((i) => i.source !== "hand")).filter((j) => j.issues.length);
  assert.deepEqual(bad.map((b) => [b.item.id, b.issues]), []);
});

test("hard rules catch each kind of fault", () => {
  const has = (it: Item, needle: string) =>
    assert.ok(checkItem(it).some((x) => x.includes(needle)), `${needle}: ${JSON.stringify(checkItem(it))}`);
  has(q(["You are on a journey."]), "cliche");
  has(q(["Trust the process, always."]), "cliche");
  has(q(["Slow-down is allowed."]), "hyphen");
  has(q(["Rest — then begin."]), "dash");
  has(q(["Pick your favorite colour."]), "US spelling");
  has(q(["This will cure your stress."]), "treatment");
  has(q(["You are fine"]), "punctuation");
  has(q(["you are fine."]), "capital");
  has(q(["Go, queen, you are allowed."]), "gendered");
  has(q(["You are allowed to rest."], "question"), "question mark");
  has(q(["You are allowed to rest."], "affirmation"), '"I"');
  has(q(["I rest.", "I rest.", "I rest."], "affirmation"), "lines");
  assert.deepEqual(checkItem(q(["Some days, getting dressed is the whole victory."])), []);
});

test("ranking prefers a concrete small moment over an abstract slogan", () => {
  assert.ok(specificity(q(["Put the kettle on and begin."])) > specificity(q(["Embrace your potential and growth."])));
});

test("near duplicates are caught, different ideas are not", () => {
  assert.ok(similarity("You do not have to earn your rest", "You don't have to earn your rest") > 0.6);
  assert.ok(similarity("Put the kettle on and begin", "The moon is full tonight") < 0.2);
  const existing: Item = { id: "a", format: "quote", lines: ["Healing is mostly small ordinary Tuesdays."], source: "hand" };
  const [dup, fresh] = judge([q(["Healing is mostly small, ordinary Tuesdays."]), q(["Leave the window open tonight."])], [existing]);
  assert.ok(dup.issues.some((i) => i.includes("too close")));
  assert.deepEqual(fresh.issues, []);
});

test("shortlist keeps only passing items, best first, capped", () => {
  const j = judge([q(["You are on a journey."]), q(["Abstract growth and potential."]), q(["Put the kettle on and begin."])], []);
  const s = shortlist(j, 5);
  assert.equal(s.length, 2);
  assert.equal(s[0].lines[0], "Put the kettle on and begin.");
});

test("prompt carries the house rules and never names a local model", () => {
  const p = buildPrompt("affirmation", 20, "rest", loadCorpus());
  assert.match(p, /UK English/);
  assert.match(p, /anyone in the middle of becoming/);
  assert.ok(!/bonsai|ollama|gemma/i.test(p));
});

test("contact sheet escapes text", () => {
  assert.ok(!contactSheet("t", [q(["<script>x</script>"])]).includes("<script>x"));
});

test("shortlist does not fill up with one repeated opening", () => {
  const items = ["I let the tea go cold.", "I let the tea stay warm.", "I let the tea brew longer.", "I can open the window.", "I keep one small promise."].map((l, i) => ({ ...q([l]), id: `x${i}` }));
  const s = shortlist(judge(items, []), 5);
  assert.ok(s.filter((i) => i.lines[0].startsWith("I let the tea")).length <= 2);
});

test("model output is normalised: strings, and many items packed into one object", () => {
  const a = normaliseModelOutput(["I rest.", { lines: ["I breathe.", "I pause."], theme: "rest" }], "affirmation");
  assert.equal(a.length, 2);
  const packed = normaliseModelOutput([{ lines: ["I rest.", "I breathe.", "I pause.", "I stop."] }], "affirmation");
  assert.equal(packed.length, 4);
});

test("default writer is Haiku and the pipeline never references a local model", async () => {
  const src = (await import("node:fs")).readFileSync("src/lib/content/pipeline.ts", "utf8");
  assert.match(src, /CLAUDE_MODEL \|\| "haiku"/);
  assert.ok(!/ollama|bonsai|gemma|11434/i.test(src.replace(/never a local model/gi, "")));
});
