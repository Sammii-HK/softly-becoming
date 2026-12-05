#!/usr/bin/env tsx
// pnpm tsx scripts/build-pinterest-bank.ts [--content <dir of corpus json files>]   (default: data/content)
// Rebuilds data/pinterest/bank.json: the vetted, ordered lines the Pinterest feeds release one by one.
// Reads the content corpus (hand and model written files), applies the house rules and the near-duplicate rule, keeps the paid products'
// content back (only a preview of the deck and each pack is ever pinned), and writes the result. Writes nothing else; posts nothing.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildBank } from "../src/lib/pinterest/bank";
import type { Item } from "../src/lib/content/schema";

const i = process.argv.indexOf("--content");
const dir = i >= 0 ? process.argv[i + 1] : join(process.cwd(), "data", "content");
if (!existsSync(dir)) throw new Error(`no corpus at ${dir} (pass --content <dir>)`);
const corpus: Item[] = readdirSync(dir).filter((f) => f.endsWith(".json")).sort().flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Item[]);
const bank = buildBank(corpus);
const out = join(process.cwd(), "data", "pinterest", "bank.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(bank, null, 1) + "\n");
for (const [slug, b] of Object.entries(bank.boards)) console.log(`${slug.padEnd(16)} ${String(b.pins.length).padStart(3)} pins  ${String(b.held.length).padStart(3)} held`);
console.log(`wrote ${out}`);
