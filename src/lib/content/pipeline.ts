import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FORMATS, Format, Item, text } from "./schema";
import { checkItem, specificity } from "./rules";
import { nearDuplicate, nearest } from "./dedupe";
import { truths, expands, resolves, affirmA, affirmB, versions, messages } from "../generator/data";

const run = promisify(execFile);

/** Everything already written or sold: the seed files plus the old programmatic pools, so nothing repeats. */
export function loadCorpus(dir = join(process.cwd(), "data", "content")): Item[] {
  const items: Item[] = [];
  if (existsSync(dir)) {
    for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      items.push(...(JSON.parse(readFileSync(join(dir, f), "utf8")) as Item[]));
    }
  }
  const flat = (xs: unknown): string[] =>
    Array.isArray(xs) ? xs.flatMap((x) => (typeof x === "string" ? [x] : flat(x))) : xs && typeof xs === "object" ? Object.values(xs).flatMap(flat) : [];
  const legacy = [...flat(truths), ...flat(expands), ...flat(resolves), ...flat(affirmA), ...flat(affirmB), ...flat(versions), ...flat(messages)];
  legacy.forEach((l, i) => items.push({ id: `legacy-${i}`, format: "quote", lines: [l], source: "legacy" }));
  return items;
}

export interface Judged { item: Item; issues: string[]; duplicateOf?: string; score: number }

/** `recent` and (with `strictBatch`) earlier candidates in the same batch must not be near copies: used when writing for posting. */
export function judge(candidates: Item[], corpus: Item[], recent: string[] = [], strictBatch = false): Judged[] {
  const accepted: Item[] = [];
  return candidates.map((item) => {
    const issues = checkItem(item);
    const close = [...recent, ...(strictBatch ? accepted.map(text) : [])].find((t) => nearDuplicate(t, text(item)));
    if (close) issues.push(`too close to a recent line: "${close}"`);
    const near = nearest(item, [...corpus, ...accepted]);
    if (near) issues.push(`too close to existing: "${text(near.item)}"`);
    if (!issues.length) accepted.push(item);
    return { item, issues, duplicateOf: near?.item.id, score: specificity(item) };
  });
}

/**
 * Lines that failed ONLY because they are too close to a recent line or to another candidate. They are good lines at the wrong time:
 * they go into the reserve and come back when the window has moved (Sammii, 4 Dec 2026: "never wasted").
 */
export function bankable(judged: Judged[]): Item[] {
  return judged.filter((j) => j.issues.length > 0 && j.issues.every((i) => i.startsWith("too close to a recent line"))).map((j) => j.item);
}

/** Passing items, most specific first, never more than `n`, and no more than two sharing the same opening words. */
export function shortlist(judged: Judged[], n: number): Item[] {
  const opening = (i: Item) => text(i).toLowerCase().split(/\s+/).slice(0, 3).join(" ");
  const seen = new Map<string, number>();
  const out: Item[] = [];
  for (const j of judged.filter((j) => !j.issues.length).sort((a, b) => b.score - a.score)) {
    const key = opening(j.item);
    if ((seen.get(key) ?? 0) >= 2) continue;
    seen.set(key, (seen.get(key) ?? 0) + 1);
    out.push(j.item);
    if (out.length === n) break;
  }
  return out;
}

const HOUSE = `You write for Softly Becoming: prompts, affirmations and journals for gentle beginnings, for anyone in the middle of becoming.
Voice: warm, grounded, specific. Like a thoughtful friend, never a guru. Short. Honest about difficulty before offering softness.
Every piece needs one concrete image or small real moment, or a surprising turn. No slogans. Not for any one gender or age.
Rules, enforced by code afterwards: UK English. No hyphens between words. No em or en dashes. No ellipsis. Always capitalise "I". Sentence case.
Banned: journey, manifest, universe, "everything happens for a reason", "you are enough", "healing is not linear", "trust the process", good vibes, hustle, blessed.
Never claim to treat, cure or diagnose anything. Reflection and journalling only.`;

const SHAPE: Record<Format, string> = {
  quote: "A standalone quote of 1 to 3 short lines, at most 28 words.",
  affirmation: 'A first person affirmation starting with "I", at most 16 words.',
  prompt: "A journalling prompt, an instruction (not a question), at most 26 words.",
  question: "A reflective journalling question ending in a question mark, at most 20 words.",
  checkin: "A very short daily check in question ending in a question mark, at most 14 words.",
};

export function buildPrompt(format: Format, n: number, theme: string | undefined, examples: Item[], avoid: string[] = []): string {
  const ex = examples.filter((e) => e.format === format && e.source === "hand").slice(0, 8).map((e) => `- ${e.lines.join(" / ")}`).join("\n");
  return `${HOUSE}

Write ${n} different ${format} items. ${SHAPE[format]}${theme ? ` Theme: ${theme}.` : ""}
Good examples of the standard (do not repeat or paraphrase them):
${ex}

${avoid.length ? `Recent lines. Do not repeat them, reword them lightly, or reuse their openings or ideas:\n${avoid.slice(-40).map((a) => `- ${a}`).join("\n")}\n\n` : ""}Return ONLY a JSON array of objects: [{"lines":["..."],"theme":"..."}]. No other text.`;
}

/** Default writer is Haiku (Sammii, 4 Dec 2026: no Sonnet unless needed, no local models for public copy). Uses the headless Claude wrapper the estate already runs (CLAUDE_CLI_PATH, e.g. ~/.local/bin/claude-bg). Never a local model. */
export async function generateWithClaude(prompt: string, format: Format, model = process.env.CLAUDE_MODEL || "haiku"): Promise<Item[]> {
  const bin = process.env.CLAUDE_CLI_PATH || "claude";
  const { stdout } = await run(bin, ["--print", "--model", model, "--max-turns", "1", prompt], { timeout: 180_000, maxBuffer: 4 * 1024 * 1024 });
  const m = stdout.match(/\[[\s\S]*\]/);
  if (!m) throw new Error(`no JSON array in response: ${stdout.slice(0, 160)}`);
  const raw = JSON.parse(m[0]) as unknown[];
  return normaliseModelOutput(raw, format);
}

/** Models sometimes return plain strings, or pack many items into one object's `lines`. Accept both, one item each. */
export function normaliseModelOutput(raw: unknown[], format: Format = "quote"): Item[] {
  const out: Item[] = [];
  const stamp = Date.now().toString(36);
  const push = (lines: string[], theme?: string, f?: Format) => out.push({ id: `gen-${stamp}-${out.length}`, format: f ?? format, lines, theme, source: "model" });
  for (const r of raw) {
    if (typeof r === "string") push([r]);
    else if (r && typeof r === "object" && Array.isArray((r as { lines?: unknown }).lines)) {
      const o = r as { lines: string[]; theme?: string; format?: Format };
      const f = o.format ?? format;
      // A single-line format with many lines means the model packed several items together.
      if (f !== "quote" && o.lines.length > 2) o.lines.forEach((l) => push([l], o.theme, f));
      else push(o.lines, o.theme, f);
    }
  }
  return out;
}

export { FORMATS };
