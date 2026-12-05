#!/usr/bin/env tsx
// pnpm tsx scripts/content-engine.ts check               -> judge the seed files against the rules
// pnpm tsx scripts/content-engine.ts sheet               -> out/content-sheet.html of every passing hand item
// pnpm tsx scripts/content-engine.ts generate <format> <n> [theme]
//    asks the headless Claude wrapper for 4n candidates, judges them (rules + duplicates), writes the shortlist
//    and a contact sheet to out/. Nothing is published, priced or posted.
import { mkdirSync, writeFileSync } from "node:fs";
import { buildPrompt, generateWithClaude, judge, loadCorpus, shortlist } from "../src/lib/content/pipeline";
import { contactSheet } from "../src/lib/content/sheet";
import { FORMATS, Format } from "../src/lib/content/schema";

async function main() {
  const [cmd, a, b, c] = process.argv.slice(2);
  mkdirSync("out", { recursive: true });
  const corpus = loadCorpus();
  if (cmd === "check") {
    const hand = corpus.filter((i) => i.source !== "legacy");
    const bad = judge(hand, corpus.filter((i) => i.source === "legacy")).filter((j) => j.issues.length);
    for (const j of bad) console.log(j.item.id, j.issues.join("; "));
    console.log(`${hand.length - bad.length}/${hand.length} pass`);
    process.exit(bad.length ? 1 : 0);
  } else if (cmd === "sheet") {
    const hand = corpus.filter((i) => i.source === "hand");
    writeFileSync("out/content-sheet.html", contactSheet("Softly Becoming: content", hand));
    console.log(`wrote out/content-sheet.html (${hand.length} items)`);
  } else if (cmd === "generate") {
    const format = a as Format;
    const n = Number(b ?? 12);
    if (!FORMATS.includes(format) || !Number.isInteger(n) || n < 1 || n > 60) throw new Error("usage: generate <format> <n 1-60> [theme]");
    const candidates = (await generateWithClaude(buildPrompt(format, n * 4, c, corpus), format)).map((i) => ({ ...i, format }));
    const judged = judge(candidates, corpus);
    const keep = shortlist(judged, n);
    const stamp = new Date().toISOString().slice(0, 10);
    writeFileSync(`out/${format}-${stamp}.json`, JSON.stringify(keep, null, 1));
    writeFileSync(`out/${format}-${stamp}.html`, contactSheet(`${format}: shortlist for review`, keep));
    console.log(`${candidates.length} candidates, ${judged.filter((j) => !j.issues.length).length} passed the rules, ${keep.length} shortlisted -> out/${format}-${stamp}.*`);
  } else {
    console.log("commands: check | sheet | generate <format> <n> [theme]");
    process.exit(2);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
