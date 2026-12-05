import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { moonEventsForYear, moonLongitude, signOf } from "../src/lib/journal/moon";
import { nearDuplicate } from "../src/lib/content/dedupe";
import { DAY_MS, FEED_START_MS, FEED_WINDOW, PIN_BOARDS, SITE, getBoard } from "../src/lib/pinterest/boards";
import { DECK, PREVIEW_CAP, PROMPT_PACKS, type Bank } from "../src/lib/pinterest/bank";
import { MOON_LEAD_MS, SHOP_LISTINGS, allPins, feedPins, pinById, pinImageUrl, pinLink, ukWhen, type Pin } from "../src/lib/pinterest/pins";
import { escapeXml, renderFeed } from "../src/lib/pinterest/feed";
import { LAYOUTS, PALETTES, styleFor } from "../src/lib/pinterest/card";

const bank = JSON.parse(readFileSync("data/pinterest/bank.json", "utf8")) as Bank;
const at = (days: number, hours = 12) => FEED_START_MS + days * DAY_MS + (hours - 9) * 3600_000;
const words = (p: Pin) => [p.title, p.description, ...p.head, ...p.sub].join(" ");

test("every board has a feed that is valid RSS with a card image, a dated item and a tagged link", () => {
  for (const board of PIN_BOARDS) {
    const xml = renderFeed(board, at(3));
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
    assert.ok(xml.includes(`href="${SITE}/pinterest/${board.slug}.xml" rel="self"`), board.slug);
    const items = xml.split("<item>").slice(1);
    assert.ok(items.length >= 1 && items.length <= FEED_WINDOW, `${board.slug} has ${items.length} items`);
    for (const it of items) {
      assert.match(it, /<title>[^<]+<\/title>/);
      assert.match(it, new RegExp(`<link>${SITE}/shop[^<]*utm_source=pinterest&amp;utm_medium=rss&amp;utm_campaign=${board.slug}&amp;utm_content=`));
      assert.match(it, new RegExp(`<media:content url="${SITE}/pinterest/pin/[^"]+\\.png" medium="image"`));
      assert.match(it, /<pubDate>[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} 20\d{2} \d{2}:\d{2}:\d{2} GMT<\/pubDate>/);
    }
    const guids = [...xml.matchAll(/<guid[^>]*>([^<]+)</g)].map((m) => m[1]);
    assert.equal(new Set(guids).size, guids.length, "guids are unique");
  }
});

test("an XML special character in a title or description is escaped", () => {
  assert.equal(escapeXml(`a & b <c> "d" 'e'`), "a &amp; b &lt;c&gt; &quot;d&quot; &apos;e&apos;");
});

test("new pins arrive on a daily schedule: one a day per line board, newest first, nothing from the future", () => {
  for (const slug of ["affirmations", "journal-prompts", "quotes", "printables"]) {
    const board = getBoard(slug)!;
    const all = allPins(board);
    for (let i = 1; i < all.length; i++) assert.equal(all[i].releaseMs - all[i - 1].releaseMs, DAY_MS / board.perDay, `${slug} pin ${i}`);
    assert.equal(feedPins(board, FEED_START_MS - 1).length, 0, `${slug} releases nothing before the start`);
    const feed = feedPins(board, at(5, 23));
    assert.ok(feed.every((p) => p.releaseMs <= at(5, 23)));
    assert.deepEqual(feed.map((p) => p.releaseMs), [...feed.map((p) => p.releaseMs)].sort((a, b) => b - a));
    assert.equal(feed.length, Math.min(6, FEED_WINDOW), `${slug} shows days 0 to 5 on day 5`);
  }
});

test("a feed is never empty from the day after the start, so Pinterest can always connect to it (moon board included, up to the last moon of 2027)", () => {
  for (const board of PIN_BOARDS) {
    const days = board.kind === "moon" ? 388 : Math.min(allPins(board).length, 30);
    for (let d = 1; d < days; d++) assert.ok(feedPins(board, at(d, 23)).length >= 1, `${board.slug} empty on day ${d}`);
  }
});

test("never samey: no near copy within 28 days on a board, no repeated opening in a row, neighbours differ in colour and layout", () => {
  for (const board of PIN_BOARDS) {
    const all = allPins(board);
    const window = 28 * board.perDay;
    for (let i = 0; i < all.length; i++) {
      for (let j = Math.max(0, i - window); j < i; j++) {
        assert.ok(all[i].id !== all[j].id, `${all[i].id} repeats`);
        if (board.kind === "lines") assert.ok(!nearDuplicate(all[i].head.join(" "), all[j].head.join(" ")), `${all[i].id} too close to ${all[j].id}`);
      }
      if (i > 0) {
        const a = styleFor(board.slug, all[i - 1].n), b = styleFor(board.slug, all[i].n);
        assert.ok(a.palette !== b.palette && a.layout !== b.layout, `${board.slug} ${i} matches its neighbour`);
      }
      const open = (x: Pin) => x.head.join(" ").toLowerCase().split(/\s+/).slice(0, 2).join(" ");
      if (i > 0 && board.kind === "lines") assert.notEqual(open(all[i]), open(all[i - 1]), `${board.slug} ${i} opens like the one before`);
    }
    assert.ok(PALETTES.length >= 5 && LAYOUTS.length >= 3);
  }
});

test("house rules hold for every word on every pin: UK English, no dashes or ellipses, no hashtags, no Etsy, no other brand", () => {
  const US = /\b(color|colors|favorite|realize|center|behavior|neighbor|journaling|gray)\b/i;
  for (const board of PIN_BOARDS) for (const p of allPins(board)) {
    const t = words(p);
    assert.ok(!/[–—]/.test(t), `${p.id} has a dash`);
    assert.ok(!/\.\.\.|…/.test(t), `${p.id} has an ellipsis`);
    assert.ok(!/#/.test(t), `${p.id} has a hashtag`);
    assert.ok(!/etsy|lunary|\bAI\b/i.test(t), `${p.id} names another brand: ${t}`);
    assert.ok(!US.test(t), `${p.id} US spelling`);
    assert.ok(p.title.length <= 100 && p.description.length <= 500, `${p.id} too long for Pinterest`);
  }
});

test("the paid products are only previewed: at most 8 deck cards and 6 prompts per pack are ever pinned", () => {
  const pins = bank.boards.affirmations.pins.filter((p) => p.fromPack === DECK.packId);
  assert.ok(pins.length <= PREVIEW_CAP.deck);
  for (const pack of Object.values(PROMPT_PACKS)) assert.ok(bank.boards["journal-prompts"].pins.filter((p) => p.fromPack === pack.packId).length <= PREVIEW_CAP.pack, pack.packId);
  for (const b of Object.values(bank.boards)) for (const p of b.pins) assert.notEqual(p.source, "legacy");
});

test("a pin that says it is from a product links to that product, others go to the shop", () => {
  for (const p of allPins(getBoard("journal-prompts")!)) {
    const link = pinLink(p);
    assert.ok(link.startsWith(`${SITE}/shop`), link);
    if (p.packId) assert.ok(link.startsWith(`${SITE}/shop/${p.packId}?`), link);
  }
});

test("moon pins: date, time and sign come from the ephemeris, in UK time, and the pin leaves after the moon", () => {
  const board = getBoard("moon-journal")!;
  const moons = moonEventsForYear(2027);
  assert.equal(moons.length, 25);
  const first = allPins(board).find((p) => p.id === "moon-journal-new-20270107")!;
  assert.deepEqual(first.sub, ["Thursday 7 January 2027", "20:25 UK time"]);
  assert.equal(first.head[0], "New Moon");
  const e = moons[0];
  assert.equal(first.head[1], `in ${signOf(moonLongitude(e.at)).sign}`);
  assert.deepEqual(ukWhen(new Date("2027-07-04T04:02:00Z")), { date: "Sunday 4 July 2027", time: "05:02 UK time" });
  assert.equal(first.releaseMs, Math.floor(e.at.getTime() / DAY_MS) * DAY_MS - MOON_LEAD_MS + board.hourUtc * 3600_000);
  assert.ok(!feedPins(board, first.releaseMs - 1).some((p) => p.id === first.id));
  assert.ok(feedPins(board, first.releaseMs).some((p) => p.id === first.id));
  assert.ok(!feedPins(board, e.at.getTime() + DAY_MS).some((p) => p.id === first.id));
  for (const p of allPins(board)) assert.match(p.description, /astronomical ephemeris/);
});

test("product pins come from the shop's own listings, never from a listing that still needs checking, and rotate through products", () => {
  const board = getBoard("printables")!;
  const all = allPins(board);
  assert.ok(all.length >= SHOP_LISTINGS.length);
  for (const p of all) assert.ok(SHOP_LISTINGS.some((l) => `sb-${l.key}` === p.packId), p.id);
  for (let i = 1; i < all.length; i++) assert.notEqual(all[i].packId, all[i - 1].packId);
  assert.equal(pinById(all[0].id)?.packId, all[0].packId);
});

test("a pin id finds its pin for the image route, and an unknown id finds nothing", () => {
  for (const board of PIN_BOARDS) { const p = allPins(board)[0]; assert.equal(pinById(p.id)?.id, p.id); assert.ok(pinImageUrl(p).endsWith(`${encodeURIComponent(p.id)}.png`)); }
  assert.equal(pinById("quotes-not-a-pin"), null);
  assert.equal(pinById("../../etc/passwd"), null);
});
