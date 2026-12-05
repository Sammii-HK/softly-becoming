#!/usr/bin/env tsx
// pnpm tsx scripts/weekly-lines.ts --start 2026-12-08 [--days 7] --channel threads
// Picks the lines for the days given (text posts, nothing rendered). Own used list per channel, so a line may serve Instagram and
// Threads on different days; it never lands on both within 14 days, and never repeats or nearly repeats inside 28 days.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { loadCorpus } from "../src/lib/content/pipeline";
import { text, type Item } from "../src/lib/content/schema";
import { THREADS_ORDER, planWeek } from "../src/lib/video/week";

const arg = (k: string, d?: string) => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1] : d; };
const STATE = process.env.SOFTLY_STATE ?? join(homedir(), "coo-scripts", "state", "softly-becoming");
const readJson = <T,>(f: string, d: T): T => (existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : d);
type Used = { text: string; date: string };
const norm = (raw: (string | Used)[]): Used[] => raw.map((u) => (typeof u === "string" ? { text: u, date: "2000-01-01" } : u));

function main() {
  const start = arg("start");
  const days = Number(arg("days", "7"));
  const channel = arg("channel", "threads");
  if (!start || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isInteger(days) || days < 1 || days > 14 || channel !== "threads") throw new Error("usage: weekly-lines.ts --start YYYY-MM-DD [--days 1-14] --channel threads");
  mkdirSync(STATE, { recursive: true });
  const out = join(STATE, `threads-${start}.json`);
  if (existsSync(out)) { console.log(`${out} exists: reusing it`); return; }
  const day = (d: string, back: number) => new Date(new Date(`${d}T00:00:00Z`).getTime() - back * 86400000).toISOString().slice(0, 10);
  const used = norm(readJson(join(STATE, "used-threads.json"), []));
  const ig = norm(readJson(join(STATE, "used.json"), []));
  const counterFile = join(STATE, "counter-threads.json");
  const counter = readJson(counterFile, { n: 0 }).n;
  const recent = [...used.filter((u) => u.date >= day(start, 28)), ...ig.filter((u) => u.date >= day(start, 14) && u.date <= day(start, -days))].map((u) => u.text);
  const older = used.filter((u) => u.date < day(start, 28)).map((u) => u.text);
  const pool: Item[] = [...loadCorpus().filter((i) => i.source !== "legacy"), ...readJson<Item[]>(join(STATE, "pool.json"), []), ...readJson<Item[]>(join(STATE, "reserve.json"), [])]
    .filter((it, i, all) => all.findIndex((o) => text(o) === text(it)) === i);
  const plan = planWeek(pool, recent, older, days, counter, THREADS_ORDER);
  if (!plan.length) throw new Error("no lines left for Threads");
  const cards = plan.map((p) => ({ date: day(start, -(p.day - 1)), id: p.item.id, format: p.item.format, text: text(p.item), n: p.counter }));
  writeFileSync(join(STATE, "used-threads.json"), JSON.stringify([...used, ...cards.map((c) => ({ text: c.text, date: c.date }))], null, 1));
  writeFileSync(counterFile, JSON.stringify({ n: counter + plan.length }));
  writeFileSync(out, JSON.stringify({ start, cards }, null, 1));
  for (const c of cards) console.log(`${c.date} ${c.format.padEnd(11)} ${c.text}`);
}
try { main(); } catch (e) { console.error(String(e).slice(0, 300)); process.exit(1); }
