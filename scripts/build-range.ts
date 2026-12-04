#!/usr/bin/env tsx
// pnpm tsx scripts/build-range.ts   -> out/range/: affirmation deck, three prompt packs, tracker, free sampler, wallpapers.
// Local files only. Nothing is uploaded, priced or listed.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import { loadCorpus } from "../src/lib/content/pipeline";
import type { Item } from "../src/lib/content/schema";
import { renderAffirmationDeck } from "../src/lib/products/deck";
import { renderPromptPack } from "../src/lib/products/promptpack";
import { renderTracker } from "../src/lib/products/tracker";
import { renderDailyPad } from "../src/lib/products/daily";
import { renderGoodNotesJournal } from "../src/lib/products/digital";
import { renderWallpaper } from "../src/lib/products/wallpaper";
import { renderSticker } from "../src/lib/products/stickers";

const OUT = join("out", "range");
const save = (name: string, bytes: Uint8Array | Buffer) => { writeFileSync(join(OUT, name), bytes); console.log(`${name} (${(bytes.length / 1024).toFixed(0)} KB)`); };

export const PACKS = [
  { key: "rebuilding", title: "Rebuilding Prompt Pack", subtitle: "24 journalling prompts for starting again", theme: "lavender" },
  { key: "self_trust", title: "Self Trust Prompt Pack", subtitle: "24 journalling prompts for knowing your own mind", theme: "teal" },
  { key: "letting_go", title: "Letting Go Prompt Pack", subtitle: "24 journalling prompts for setting things down", theme: "blush" },
] as const;

const INTRO = [
  "Print the pages you want, or fill them in on a tablet. Take one prompt at a time.",
  "Write for as long as it feels useful: a line, a page, or ten minutes by the clock.",
  "You do not have to share what you write, or reread it. Some people keep the pages, some recycle them.",
  "These prompts are for reflection and journalling. They are not medical or professional advice.",
];

async function main() {
  mkdirSync(OUT, { recursive: true });
  const all = loadCorpus().filter((i) => i.source !== "legacy");
  const affirmations = all.filter((i) => i.format === "affirmation");
  const deckItems = affirmations.slice(0, 32);
  save("gentle-affirmation-deck.pdf", await renderAffirmationDeck(deckItems));

  const packItems: Record<string, Item[]> = {};
  for (const p of PACKS) {
    packItems[p.key] = all.filter((i) => i.format === "prompt" && i.theme === p.key);
    save(`${p.key.replace("_", "-")}-prompt-pack.pdf`, await renderPromptPack(packItems[p.key], { title: p.title, subtitle: p.subtitle, theme: p.theme, intro: INTRO }));
  }
  save("30-day-small-wins-tracker.pdf", await renderTracker());
  save("gentle-digital-journal-goodnotes.pdf", await renderGoodNotesJournal(all.filter((i) => i.format === "question"), { rebuilding: packItems.rebuilding, self_trust: packItems.self_trust, letting_go: packItems.letting_go }));
  save("gentle-daily-reflection-pad.pdf", await renderDailyPad(all.filter((i) => i.format === "question")));

  // Free sampler: six prompts (two from each pack) and a sheet of eight cards, merged into one PDF.
  const sample = PACKS.flatMap((p) => packItems[p.key].slice(0, 2));
  const a = await PDFDocument.load(await renderPromptPack(sample, { title: "Gentle Starter Sampler", subtitle: "Six prompts and eight cards to try", theme: "periwinkle", intro: INTRO }));
  const b = await PDFDocument.load(await renderAffirmationDeck(affirmations.slice(0, 8), "Starter Cards"));
  const merged = await PDFDocument.create();
  merged.setTitle("Gentle Starter Sampler"); merged.setAuthor("Softly Becoming");
  for (const src of [a, b]) for (const pg of await merged.copyPages(src, src.getPageIndices())) merged.addPage(pg);
  save("free-starter-sampler.pdf", await merged.save());

  // Twelve phone wallpapers from quotes and affirmations, cycling every colour.
  const words = [...all.filter((i) => i.format === "quote"), ...affirmations].slice(0, 12);
  const themes = ["blush", "lavender", "teal", "periwinkle", "mauve", "plum", "cream", "twilight"];
  mkdirSync(join(OUT, "wallpapers"), { recursive: true });
  for (let i = 0; i < words.length; i++) {
    const png = await renderWallpaper(words[i].lines.join(" "), themes[i % themes.length]);
    save(join("wallpapers", `${String(i + 1).padStart(2, "0")}-${themes[i % themes.length]}.png`), png);
  }

  // Word stickers for GoodNotes: short lines only, transparent PNGs, one colour each in rotation.
  const short = all.filter((i) => (i.format === "affirmation" || i.format === "quote") && i.lines.join(" ").split(/\s+/).length <= 9).slice(0, 24);
  const stickerThemes = ["blush", "lavender", "teal", "periwinkle", "mauve", "cream"];
  mkdirSync(join(OUT, "stickers"), { recursive: true });
  for (let i = 0; i < short.length; i++) save(join("stickers", `${String(i + 1).padStart(2, "0")}-${stickerThemes[i % stickerThemes.length]}.png`), await renderSticker(short[i].lines.join(" "), stickerThemes[i % stickerThemes.length]));
}
main().catch((e) => { console.error(e); process.exit(1); });
