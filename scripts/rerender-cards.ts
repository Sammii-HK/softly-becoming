#!/usr/bin/env tsx
// pnpm tsx scripts/rerender-cards.ts <week-manifest.json> [--only 2026-12-05,2026-12-06]
// Re-renders the cards of an existing week manifest with the current renderer (same lines, colours and speeds) into <id>-v2.mp4 next
// to the originals, and writes the new paths into <manifest>.v2.json. Nothing is uploaded or posted.
import { readFileSync, writeFileSync } from "node:fs";
import { renderTypedCard } from "../src/lib/video/typed-card";
import type { Item } from "../src/lib/content/schema";

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("usage: rerender-cards.ts <week-manifest.json> [--only d1,d2]");
  const onlyArg = process.argv.indexOf("--only");
  const only = onlyArg >= 0 ? new Set(process.argv[onlyArg + 1].split(",")) : null;
  const m = JSON.parse(readFileSync(file, "utf8")) as { cards: { date: string; id: string; format: Item["format"]; text: string; theme: string; style: never; video: string; cover: string }[] };
  const out = [];
  for (const c of m.cards) {
    if (only && !only.has(c.date)) continue;
    const video = c.video.replace(/\.mp4$/, "-v2.mp4");
    const item: Item = { id: c.id, format: c.format, lines: [c.text], source: "model" };
    await renderTypedCard(item, video, c.theme, c.style);
    out.push({ ...c, video, cover: video.replace(/\.mp4$/, "-cover.png") });
    console.log(`${c.date} ${video.split("/").pop()}`);
  }
  writeFileSync(file.replace(/\.json$/, ".v2.json"), JSON.stringify({ cards: out }, null, 1));
}
main().catch((e) => { console.error(String(e).slice(0, 300)); process.exit(1); });
