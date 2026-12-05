import test from "node:test";
import assert from "node:assert/strict";
import { shapeProducts, type StripeLikePrice, type StripeLikeProduct } from "../src/lib/store/shape";
import { STORE_PRODUCTS, isOldProduct } from "../src/lib/store/catalogue";

const prod = (id: string, meta: Record<string, string>): StripeLikeProduct => ({ id, name: id, description: "d", images: [], created: 1_700_000_000, metadata: meta });
const price = (id: string, product: string, tier: string, p: number): StripeLikePrice => ({ id, product, unit_amount: p, metadata: { licenseType: tier } });

test("a product with only a personal price is shown; one with none is not", () => {
  const r = shapeProducts(
    [prod("a", { packId: "sb-a", totalImages: "32", unit: "cards", series: "printables" }), prod("b", { packId: "sb-b", totalImages: "5" })],
    [price("p1", "a", "personal", 499)],
  );
  assert.equal(r.products.length, 1);
  assert.equal(r.products[0].prices.personal.formatted, "£4.99");
  assert.deepEqual(Object.keys(r.products[0].prices), ["personal"]);
  assert.equal(r.products[0].unit, "cards");
});

test("only the personal price is ever shown, even if old commercial prices exist in Stripe", () => {
  const r = shapeProducts([prod("q", { packId: "morning-vol3", totalImages: "30" })], [price("a", "q", "personal", 799), price("b", "q", "commercial", 1299), price("c", "q", "extended", 1999)]);
  assert.equal(r.products[0].unit, "images");
  assert.deepEqual(Object.keys(r.products[0].prices), ["personal"]);
});

test("store catalogue: ten unique products, one personal price each, all in a known series", () => {
  assert.equal(STORE_PRODUCTS.length, 10);
  assert.equal(new Set(STORE_PRODUCTS.map((p) => p.packId)).size, 10);
  for (const p of STORE_PRODUCTS) {
    assert.ok(p.pricePence >= 199 && p.pricePence <= 1999, p.packId);
    assert.ok(["printables", "digital-journals", "digital-downloads"].includes(p.series));
    assert.ok(p.count > 0 && p.unit.length > 0);
  }
});

test("old products are the ones outside the range", () => {
  assert.equal(isOldProduct({ packId: "morning-affirmations-vol3-20251018T174202" }), true);
  assert.equal(isOldProduct({ packId: "sb-affirmation-deck" }), false);
  assert.equal(isOldProduct({}), false);
});

import { readFileSync } from "node:fs";
test("the shop and home page no longer offer commercial or extended licences", () => {
  for (const f of ["src/app/shop/page.tsx", "src/app/shop/layout.tsx", "src/app/shop/components/ProductCard.tsx", "src/app/page.tsx"]) {
    assert.ok(!/commercial|extended/i.test(readFileSync(f, "utf8")), `${f} still mentions commercial or extended`);
  }
  assert.match(readFileSync("src/app/terms/page.tsx", "utf8"), /one licence: personal use/);
});
