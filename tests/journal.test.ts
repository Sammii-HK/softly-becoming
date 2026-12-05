import test from "node:test";
import assert from "node:assert/strict";
import { moonEventsForYear, signOf } from "../src/lib/journal/moon";
import { buildJournalPages, formatWhen } from "../src/lib/journal/pages";
import * as content from "../src/lib/journal/content";
import { renderJournal } from "../src/lib/journal/pdf";

test("2027 moons come from the ephemeris and alternate new/full", () => {
  const e = moonEventsForYear(2027);
  assert.equal(e.length, 25);
  assert.equal(e[0].kind, "new");
  assert.equal(e[0].at.toISOString().slice(0, 10), "2027-01-07");
  for (let i = 1; i < e.length; i++) {
    assert.notEqual(e[i].kind, e[i - 1].kind);
    assert.ok(e[i].at > e[i - 1].at);
  }
});

test("sign lookup wraps correctly at the edges", () => {
  assert.deepEqual(signOf(0), { sign: "Aries", degree: 0 });
  assert.deepEqual(signOf(359.9), { sign: "Pisces", degree: 29 });
  assert.deepEqual(signOf(-1), { sign: "Pisces", degree: 29 });
});

test("dates print in UK time, not UTC (winter and summer)", () => {
  assert.match(formatWhen(new Date("2027-01-07T20:25:00Z")), /20:25 UK time/);
  assert.match(formatWhen(new Date("2027-07-04T04:02:00Z")), /05:02 UK time/);
});

test("journal has a page for every moon plus front matter", () => {
  const pages = buildJournalPages(2027);
  assert.equal(pages.filter((p) => p.type === "moon").length, 25);
  assert.equal(pages[0].type, "cover");
});

test("public words: UK English, no em dashes, no treatment claims", () => {
  const text = JSON.stringify(content);
  assert.ok(!text.includes("—"), "em dash found");
  assert.ok(!/\b(cure|treat|diagnos|therapy)\b/i.test(text), "treatment claim");
  assert.ok(!/\b(color|center|journaling)\b/i.test(text), "US spelling");
});

test("PDF renders and is a real PDF", async () => {
  const bytes = await renderJournal(2027);
  assert.equal(Buffer.from(bytes.slice(0, 4)).toString(), "%PDF");
  assert.ok(bytes.length > 10_000);
});
