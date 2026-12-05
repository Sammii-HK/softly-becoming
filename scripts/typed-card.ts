#!/usr/bin/env tsx
// pnpm tsx scripts/typed-card.ts <item id | "N" for the first N seed items of a format> [cream|plum]
// Renders MP4 text cards to out/video/. Nothing is uploaded or posted.
import { join } from "node:path";
import { loadCorpus } from "../src/lib/content/pipeline";
import { renderTypedCard } from "../src/lib/video/typed-card";

async function main() {
  const [which, theme = "cream"] = process.argv.slice(2);
  if (!which) { console.log("usage: typed-card.ts <item id> [cream|plum]"); process.exit(2); }
  const items = loadCorpus().filter((i) => i.source === "hand");
  const chosen = items.filter((i) => i.id === which);
  if (!chosen.length) throw new Error(`no hand item with id ${which}`);
  for (const it of chosen) {
    const out = join("out", "video", `${it.id}-${theme}.mp4`);
    const r = await renderTypedCard(it, out, theme);
    console.log(`${out}: ${r.frames} frames, ${r.seconds.toFixed(1)}s`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
