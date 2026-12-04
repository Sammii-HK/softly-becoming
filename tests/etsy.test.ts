import test from "node:test";
import assert from "node:assert/strict";
import { BUNDLE, LISTINGS, checkListing, description, netEstimate } from "../src/lib/etsy/listings";

test("every listing passes the Etsy limits and the house rules", () => {
  assert.ok(LISTINGS.length >= 10);
  for (const l of LISTINGS) assert.deepEqual(checkListing(l), [], l.key);
  assert.ok(BUNDLE.title.length <= 140);
});

test("bundle contains only listings that exist, and costs less than buying them", () => {
  const byKey = new Map(LISTINGS.map((l) => [l.key, l]));
  for (const k of BUNDLE.contains) assert.ok(byKey.has(k), k);
  const sum = BUNDLE.contains.reduce((s, k) => s + byKey.get(k)!.price, 0);
  assert.ok(BUNDLE.price < sum);
});

test("descriptions disclose AI help, say digital only, and are not medical advice", () => {
  for (const l of LISTINGS) {
    const d = description(l);
    assert.match(d, /Software tools, including AI, helped/);
    assert.match(d, /digital download/i);
    assert.match(d, /not medical or professional advice/);
    assert.ok(!/—/.test(d));
  }
});

test("fee estimate leaves most of the price and shrinks sensibly", () => {
  assert.ok(netEstimate(4.99) > 4 && netEstimate(4.99) < 4.99);
  assert.ok(netEstimate(2.49) < netEstimate(8.99));
});
