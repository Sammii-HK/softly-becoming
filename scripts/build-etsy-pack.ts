#!/usr/bin/env tsx
// pnpm tsx scripts/build-etsy-pack.ts   (run scripts/build-range.ts first)
// Writes out/etsy/<listing>/: listing.md, 01..05 listing images, and the file to upload. Nothing is sent to Etsy.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { BUNDLE, LISTINGS, checkListing, description, netEstimate, type Listing } from "../src/lib/etsy/listings";
import { listingImages } from "../src/lib/etsy/images";
import { pdfPagePng } from "../src/lib/etsy/previews";

const OUT = join("out", "etsy");
const SRC = (p: string) => (p.startsWith("range/") ? join("out", p) : join("out", p));

async function previewsFor(l: Listing): Promise<Buffer[]> {
  if (l.previews.kind === "png") {
    // Transparent PNGs trip the image renderer, so sit each one on white first (the products themselves stay transparent).
    const dir = join("out", "etsy", "_previews");
    mkdirSync(dir, { recursive: true });
    return l.previews.files.slice(0, 6).map((f) => {
      if (!f.includes("stickers")) return readFileSync(SRC(f)); // wallpapers are opaque already
      const flat = join(dir, `flat-${f.replace(/[\/]/g, "-")}`);
      if (!existsSync(flat)) execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "lavfi", "-i", "color=white:s=900x360", "-i", SRC(f), "-filter_complex", "[0:v][1:v]overlay=shortest=1", "-frames:v", "1", flat]);
      return readFileSync(flat);
    });
  }
  const pdf = SRC(l.file.path);
  const out: Buffer[] = [];
  for (const p of l.previews.pages) out.push(await pdfPagePng(pdf, p));
  return out;
}

function fileLine(l: Listing): string {
  return l.file.kind === "zip" ? "ZIP of PNG files" : l.key === "goodnotes-journal" ? "PDF  \u00b7  for GoodNotes" : l.key.includes("pad") ? "PDF  \u00b7  A5" : "PDF  \u00b7  A4";
}

const md = (l: Listing) => `# Etsy listing: ${l.name}

${l.needsCheck ? `**Check before listing:** ${l.needsCheck}\n\n` : ""}## Title (${l.title.length} characters)

\`\`\`
${l.title}
\`\`\`

## Tags (13)

${l.tags.map((t) => `- ${t}`).join("\n")}

## Description

\`\`\`text
${description(l)}
\`\`\`

## Price

Proposed **\u00a3${l.price.toFixed(2)}**: yours to set. About \u00a3${netEstimate(l.price).toFixed(2)} kept from one sale after Etsy's fees (estimate from third party fee guides: \u00a30.16 listing, 6.5% transaction, 4% + 20p processing, about 0.4% regulatory fee; VAT on fees would take a little more).

## Files

- Upload: \`${l.file.path.split("/").pop()}\`
- Images: 01-cover to 05-details (2000 x 1500)
- Etsy category: Paper & Party Supplies > Paper > Stationery or Digital Prints; listing type: Digital files; "Made by": you; AI help disclosed in the description (Etsy's creativity standards).
`;

async function main() {
  mkdirSync(OUT, { recursive: true });
  for (const l of LISTINGS) {
    const bad = checkListing(l);
    if (bad.length) throw new Error(`${l.key}: ${bad.join("; ")}`);
    const dir = join(OUT, l.key);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "listing.md"), md(l));
    const imgs = await listingImages(l, await previewsFor(l), fileLine(l));
    imgs.forEach((b, i) => writeFileSync(join(dir, `${String(i + 1).padStart(2, "0")}-${["cover", "inside", "included", "how-it-works", "details"][i]}.png`), b));
    const fname = l.file.path.split("/").pop()!;
    if (l.file.kind === "pdf") copyFileSync(SRC(l.file.path), join(dir, fname));
    else {
      const zip = join(process.cwd(), dir, fname);
      execFileSync("zip", ["-qj", zip, ...execFileSync("ls", [SRC(l.file.zipOf!)]).toString().trim().split("\n").map((f) => join(SRC(l.file.zipOf!), f))]);
    }
    console.log(`${l.key}: ${imgs.length} images, ${fname}`);
  }
  const byKey = new Map(LISTINGS.map((l) => [l.key, l]));
  const sum = BUNDLE.contains.reduce((s, k) => s + byKey.get(k)!.price, 0);
  const rows = LISTINGS.map((l) => `| ${l.name} | \u00a3${l.price.toFixed(2)} | \u00a3${netEstimate(l.price).toFixed(2)} | ${l.needsCheck ? "check first" : ""} |`).join("\n");
  writeFileSync(join(OUT, "README.md"), `# Etsy pack: first range\n\nNothing here is on Etsy. Each folder has the listing text, five images and the file to upload.\n\n| Listing | Proposed price | Kept per sale (est.) | Note |\n|---|---|---|---|\n${rows}\n\nBundle idea: ${BUNDLE.name} at \u00a3${BUNDLE.price.toFixed(2)} (the parts add up to \u00a3${sum.toFixed(2)}): ${BUNDLE.contains.join(", ")}. Build it after the first sales so reviews land on the single items.\n`);
  console.log("wrote out/etsy/README.md");
}
main().catch((e) => { console.error(e); process.exit(1); });
