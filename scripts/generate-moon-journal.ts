#!/usr/bin/env tsx
// Usage: pnpm tsx scripts/generate-moon-journal.ts 2027
// Writes out/moon-phase-journal-<year>.pdf. Nothing is uploaded, priced or published.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderJournal } from "../src/lib/journal/pdf";

async function main() {
  const year = Number(process.argv[2] ?? new Date().getUTCFullYear() + 1);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new Error(`bad year: ${process.argv[2]}`);
  mkdirSync("out", { recursive: true });
  const file = join("out", `moon-phase-journal-${year}.pdf`);
  const bytes = await renderJournal(year);
  writeFileSync(file, bytes);
  console.log(`wrote ${file} (${(bytes.length / 1024).toFixed(0)} KB)`);
}
main().catch((e) => { console.error(e); process.exit(1); });
