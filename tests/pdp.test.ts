import test from "node:test";
import assert from "node:assert/strict";
import { forStore } from "../src/lib/store/copy";
import { LISTINGS } from "../src/lib/etsy/listings";

test("shop copy never sends a buyer to Etsy", () => {
  assert.equal(forStore("Download the PDF from your Etsy purchases page."), "Download the PDF from the link on your order confirmation page.");
  for (const l of LISTINGS) for (const t of [...l.includes, ...l.details, ...l.howTo]) assert.ok(!/etsy/i.test(forStore(t)), t);
});

test("every product has a listing with something to show on its page", () => {
  for (const l of LISTINGS) assert.ok(l.includes.length > 0 && l.details.length > 0 && l.howTo.length === 3, l.key);
});
