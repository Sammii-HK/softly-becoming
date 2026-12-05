#!/usr/bin/env tsx
// pnpm tsx scripts/weekly-cards.ts --start 2026-12-07 [--days 7] [--no-generate]
// Plans and renders the coming week's cards: tops the writing pool up with Haiku (rules + duplicate checks), picks a week
// that is varied in format, colour, layout and backdrop, renders MP4 + cover for each, and writes week-<start>.json.
// State lives outside the repo: $SOFTLY_STATE (default ~/coo-scripts/state/softly-becoming). Nothing is uploaded or posted here.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { bankable, buildPrompt, generateWithClaude, judge, loadCorpus, shortlist } from "../src/lib/content/pipeline";
import { nearDuplicate } from "../src/lib/content/dedupe";
import { text, type Format, type Item } from "../src/lib/content/schema";
import { renderTypedCard } from "../src/lib/video/typed-card";
import { formatsFor, planWeek, topicFor } from "../src/lib/video/week";

const arg = (k: string, d?: string) => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1] : d; };
const STATE = process.env.SOFTLY_STATE ?? join(homedir(), "coo-scripts", "state", "softly-becoming");
const readJson = <T,>(f: string, d: T): T => (existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : d);

async function main() {
  const start = arg("start");
  const days = Number(arg("days", "7"));
  if (!start || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isInteger(days) || days < 1 || days > 14) throw new Error("usage: weekly-cards.ts --start YYYY-MM-DD [--days 1-14] [--no-generate]");
  mkdirSync(join(STATE, "cards"), { recursive: true });
  const manifestFile = join(STATE, `week-${start}.json`);
  if (existsSync(manifestFile)) { console.log(`week-${start}.json already exists: reusing it (nothing re-made)`); return; }

  const counterFile = join(STATE, "counter.json");
  const usedFile = join(STATE, "used.json");
  const poolFile = join(STATE, "pool.json");
  const reserveFile = join(STATE, "reserve.json");
  const counter = readJson(counterFile, { n: 0 }).n;
  const raw = readJson<(string | { text: string; date: string })[]>(usedFile, []);
  const used = raw.map((u) => (typeof u === "string" ? { text: u, date: "2000-01-01" } : u)); // old entries without a date count as old
  const WINDOW_DAYS = 28; // lines inside this window must not even be close to a new one
  const since = new Date(new Date(`${start}T00:00:00Z`).getTime() - WINDOW_DAYS * 86400000).toISOString().slice(0, 10);
  const recent = used.filter((u) => u.date >= since).map((u) => u.text);
  const older = used.filter((u) => u.date < since).map((u) => u.text);
  const usedTexts = used.map((u) => u.text);
  let pool = readJson<Item[]>(poolFile, []);
  let reserve = readJson<Item[]>(reserveFile, []); // good lines that were too close to a recent one: kept, never thrown away
  const base = loadCorpus();
  const legacy = base.filter((i) => i.source === "legacy");
  const unusedSeed = base.filter((i) => i.source !== "legacy");

  // Top the pool up: ask Haiku for each format this week needs, on this week's topic.
  let generated = 0;
  let generateNote = "";
  if (!process.argv.includes("--no-generate")) {
    const need = new Map<Format, number>();
    for (const f of formatsFor(days, counter)) need.set(f, (need.get(f) ?? 0) + 1);
    for (const [fmt, n] of need) {
      const have = [...unusedSeed, ...pool].filter((i) => i.format === fmt && !usedTexts.includes(text(i))).length;
      if (have >= n * 3) continue; // plenty left
      try {
        const known = [...legacy, ...unusedSeed, ...pool];
        const cand = (await generateWithClaude(buildPrompt(fmt, n * 5, topicFor(counter), known, recent), fmt)).map((i) => ({ ...i, format: fmt }));
        const judged = judge(cand, known, [...recent, ...pool.map(text)], true);
        const keep = shortlist(judged, n * 3);
        pool = [...pool, ...keep];
        generated += keep.length;
        for (const b of bankable(judged)) if (!reserve.some((r) => nearDuplicate(text(r), text(b)))) reserve.push(b);
      } catch (e) { generateNote += `${fmt}: ${String(e).slice(0, 120)}; `; }
    }
    writeFileSync(poolFile, JSON.stringify(pool, null, 1));
    writeFileSync(reserveFile, JSON.stringify(reserve, null, 1));
  }

  // The reserve is part of the pool: a held line is picked as soon as nothing recent is close to it any more.
  const plan = planWeek([...unusedSeed, ...pool, ...reserve], recent, older, days, counter);
  if (!plan.length) throw new Error("nothing left to post: the pool is empty and generation failed. " + generateNote);
  const manifest = [];
  for (const p of plan) {
    const date = new Date(new Date(`${start}T00:00:00Z`).getTime() + (p.day - 1) * 86400000).toISOString().slice(0, 10);
    const file = join(STATE, "cards", `${date}-${p.item.id}.mp4`);
    const r = await renderTypedCard(p.item, file, p.look.theme, p.look.style);
    manifest.push({ date, id: p.item.id, format: p.item.format, text: text(p.item), theme: p.look.theme, style: p.look.style, video: file, cover: file.replace(/\.mp4$/, "-cover.png"), seconds: +r.seconds.toFixed(1), source: p.item.source });
    console.log(`${date} ${p.item.format.padEnd(11)} ${p.look.theme.padEnd(10)} ${p.look.style.layout.padEnd(6)} ${p.look.style.backdrop.padEnd(5)} ${text(p.item)}`);
  }
  const usedNow = new Set(manifest.map((m) => m.text));
  reserve = reserve.filter((r) => !usedNow.has(text(r)));
  writeFileSync(reserveFile, JSON.stringify(reserve, null, 1));
  writeFileSync(usedFile, JSON.stringify([...used, ...manifest.map((m) => ({ text: m.text, date: m.date }))], null, 1));
  writeFileSync(counterFile, JSON.stringify({ n: counter + plan.length }));
  writeFileSync(manifestFile, JSON.stringify({ start, generated, generateNote, banked: reserve.length, cards: manifest }, null, 1));
  console.log(`${manifest.length} cards, ${generated} newly written, manifest ${manifestFile}`);
}
main().catch((e) => { console.error(String(e).slice(0, 400)); process.exit(1); });
