#!/usr/bin/env tsx
// pnpm tsx scripts/pinterest-preview.ts [--at 2026-12-12T12:00:00Z] [--write docs/pinterest/samples]
// Prints each board's feed as it would be served at a given moment, plus how many pins are still to release (the runway), and
// optionally writes the XML files. Reads only the committed bank, the product listings and the ephemeris; posts and connects nothing.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PIN_BOARDS } from "../src/lib/pinterest/boards";
import { renderFeed } from "../src/lib/pinterest/feed";
import { allPins, feedPins, runway } from "../src/lib/pinterest/pins";

const arg = (k: string) => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1] : undefined; };
const now = arg("at") ? Date.parse(arg("at")!) : Date.now();
if (Number.isNaN(now)) throw new Error("--at must be an ISO date such as 2026-12-12T12:00:00Z");
const dir = arg("write");
if (dir) mkdirSync(dir, { recursive: true });
console.log(`at ${new Date(now).toISOString()}`);
for (const b of PIN_BOARDS) {
  const items = feedPins(b, now).length;
  const total = allPins(b).length;
  const r = runway(b, now);
  const ends = r.lastReleaseMs ? new Date(r.lastReleaseMs).toISOString().slice(0, 10) : "n/a";
  console.log(`${b.slug.padEnd(16)} ${String(items).padStart(2)} in feed  ${String(total).padStart(3)} pins in all  ${String(r.left).padStart(3)} still to release  last release ${ends}${b.kind === "moon" ? "" : `  (${Math.ceil(r.left / b.perDay)} days of runway)`}`);
  if (dir) writeFileSync(join(dir, `${b.slug}.xml`), renderFeed(b, now));
}
