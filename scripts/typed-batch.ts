#!/usr/bin/env tsx
// pnpm tsx scripts/typed-batch.ts [days=7] [themes=all|comma list] [startDate=YYYY-MM-DD]
// Renders a run of daily typed cards (MP4 + cover PNG) with a manifest and contact sheet in out/week-<start>/.
// Nothing is scheduled, uploaded or posted: the manifest is what a reviewed posting step would read.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadCorpus } from "../src/lib/content/pipeline";
import { contactSheet } from "../src/lib/content/sheet";
import { planBatch } from "../src/lib/video/batch";
import { THEMES, renderTypedCard } from "../src/lib/video/typed-card";

async function main() {
  const days = Number(process.argv[2] ?? 7);
  const themes = !process.argv[3] || process.argv[3] === "all" ? Object.keys(THEMES) : process.argv[3].split(",");
  for (const t of themes) if (!THEMES[t]) throw new Error(`unknown theme ${t}; have ${Object.keys(THEMES).join(", ")}`);
  const start = new Date(process.argv[4] ?? Date.now());
  if (!Number.isInteger(days) || days < 1 || days > 31 || Number.isNaN(start.getTime())) throw new Error("usage: typed-batch.ts [days 1-31] [themes] [startDate]");
  const hand = loadCorpus().filter((i) => i.source === "hand");
  const slots = planBatch(hand, days, themes);
  const dir = join("out", `week-${start.toISOString().slice(0, 10)}`);
  mkdirSync(dir, { recursive: true });
  const manifest = [];
  for (const s of slots) {
    const date = new Date(start.getTime() + (s.day - 1) * 86400000).toISOString().slice(0, 10);
    const file = join(dir, `${date}-${s.item.id}-${s.theme}.mp4`);
    const r = await renderTypedCard(s.item, file, s.theme);
    manifest.push({ date, id: s.item.id, format: s.item.format, theme: s.theme, text: s.item.lines.join(" "), video: file, cover: file.replace(/\.mp4$/, "-cover.png"), seconds: +r.seconds.toFixed(1) });
    console.log(`${date} ${s.item.format.padEnd(11)} ${s.theme.padEnd(10)} ${s.item.lines.join(" ")}`);
  }
  writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 1));
  writeFileSync(join(dir, "review.html"), contactSheet(`Week of ${dir.slice(-10)}: review before anything is posted`, slots.map((s) => ({ ...s.item, theme: s.theme }))));
  console.log(`${manifest.length} cards -> ${dir}/ (manifest.json, review.html)`);
}
main().catch((e) => { console.error(e); process.exit(1); });
