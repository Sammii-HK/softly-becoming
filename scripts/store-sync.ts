#!/usr/bin/env tsx
// Puts the new range in the Softly Becoming store (Stripe products + files and images in Vercel Blob) and archives the old dated packs.
//
//   pnpm tsx scripts/store-sync.ts                          DRY RUN (default): reads the live shop, prints exactly what would change, writes nothing
//   pnpm tsx scripts/store-sync.ts --live                   creates the range (needs STRIPE_SECRET_KEY and BLOB_READ_WRITE_TOKEN in the environment)
//   pnpm tsx scripts/store-sync.ts --live --archive-old     also archives the old products (active=false: reversible, never deleted)
//
// Run `pnpm tsx scripts/build-range.ts` and `pnpm tsx scripts/build-etsy-pack.ts` first: the files and images come from out/.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import JSZip from "jszip";
import { LICENCE_NOTE, STORE_PRODUCTS, isOldProduct, type StoreProduct } from "../src/lib/store/catalogue";

const LIVE = process.argv.includes("--live");
const ARCHIVE = process.argv.includes("--archive-old");
const SHOP = process.env.SHOP_URL ?? "https://www.softlybecoming.uk";
const money = (p: number) => `£${(p / 100).toFixed(2)}`;

async function liveShop(): Promise<{ packId: string; packName: string; prices: { personal: { formatted: string } } }[]> {
  const r = await fetch(`${SHOP}/api/shop/products`);
  const j = (await r.json()) as { products?: { packId: string; packName: string; prices: { personal: { formatted: string } } }[] };
  return j.products ?? [];
}

function files(p: StoreProduct) {
  const file = join("out", "etsy", p.listing.key, p.zip.path.split("/").pop()!);
  const images = [1, 2, 3, 4, 5].map((i) => join("out", "etsy", p.listing.key, `0${i}-${["cover", "inside", "included", "how-it-works", "details"][i - 1]}.png`));
  return { file, images };
}

async function buildZip(p: StoreProduct): Promise<Buffer> {
  const { file } = files(p);
  const zip = new JSZip();
  if (p.zip.kind === "pdf") zip.file(file.split("/").pop()!, readFileSync(file));
  else await zip.loadAsync(readFileSync(file));
  zip.file("LICENSE.txt", `${p.name}\n\n${LICENCE_NOTE}\n`);
  return zip.generateAsync({ type: "nodebuffer" });
}

async function main() {
  const current = await liveShop();
  const old = current.filter((c) => isOldProduct({ packId: c.packId }));
  const have = new Set(current.map((c) => c.packId));
  console.log(`${LIVE ? "LIVE RUN" : "DRY RUN (nothing is written)"}  shop: ${SHOP}\n`);
  console.log("Would create:");
  for (const p of STORE_PRODUCTS) {
    const { file, images } = files(p);
    const missing = [file, ...images].filter((f) => !existsSync(f));
    console.log(`  ${have.has(p.packId) ? "exists, skipped" : "create"}  ${p.packId.padEnd(28)} ${money(p.pricePence).padStart(7)}  ${p.count} ${p.unit}  [${p.series}]${missing.length ? `  MISSING FILES: ${missing.join(", ")}` : ""}`);
  }
  console.log(`\nWould archive (active=false, reversible):${ARCHIVE ? "" : "  [only with --archive-old]"}`);
  for (const o of old) console.log(`  ${o.packId}  ${o.packName}  ${o.prices.personal.formatted}`);
  if (!LIVE) { console.log("\nNothing was changed. Add --live to create."); return; }

  if (!process.env.STRIPE_SECRET_KEY || !process.env.BLOB_READ_WRITE_TOKEN) throw new Error("--live needs STRIPE_SECRET_KEY and BLOB_READ_WRITE_TOKEN in the environment");
  const { default: Stripe } = await import("stripe");
  const { put } = await import("@vercel/blob");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" });

  for (const p of STORE_PRODUCTS) {
    if (have.has(p.packId)) continue;
    const { images } = files(p);
    // The zip keeps a random suffix in its address so the download link cannot be guessed; the download route finds it by packId.
    await put(`packs/${p.series}/${p.packId}.zip`, await buildZip(p), { access: "public", contentType: "application/zip", addRandomSuffix: true });
    const urls: string[] = [];
    for (const img of images) urls.push((await put(`previews/${p.series}/${p.packId}-${img.split("/").pop()}`, readFileSync(img), { access: "public", contentType: "image/png", addRandomSuffix: false })).url);
    const product = await stripe.products.create({
      name: p.name, description: p.description, images: urls, shippable: false,
      metadata: { packId: p.packId, series: p.series, totalImages: String(p.count), unit: p.unit, format: p.zip.kind, type: "digital_product", createdBy: "softly-becoming-studio", generatedAt: new Date().toISOString(), theme: p.listing.theme },
      url: `${process.env.NEXT_PUBLIC_BASE_URL ?? SHOP}/shop?product=${p.packId}`,
    });
    await stripe.prices.create({ product: product.id, currency: "gbp", unit_amount: p.pricePence, nickname: `${p.name} - personal licence`, metadata: { packId: p.packId, licenseType: "personal", totalImages: String(p.count) } });
    console.log(`created ${p.packId} ${money(p.pricePence)}`);
  }

  if (ARCHIVE) {
    const products = await stripe.products.list({ active: true, limit: 100 });
    for (const pr of products.data.filter((x) => isOldProduct(x.metadata))) {
      const prices = await stripe.prices.list({ product: pr.id, active: true, limit: 20 });
      for (const price of prices.data) await stripe.prices.update(price.id, { active: false });
      await stripe.products.update(pr.id, { active: false, metadata: { ...pr.metadata, archivedAt: new Date().toISOString(), archivedBy: "store-sync" } });
      console.log(`archived ${pr.metadata.packId}`);
    }
  }
}
main().catch((e) => { console.error(String(e).slice(0, 400)); process.exit(1); });
