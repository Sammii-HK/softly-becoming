import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { nanoid } from "nanoid";
import { Theme, Tone, Structure, Quote } from "./schema";
import { themeTags } from "./data";
import { guardQuote } from "@/lib/quality/contentGuard";
import { toUK } from "@/lib/quality/ukSpelling";

const execFileAsync = promisify(execFile);

export const THEMES: Theme[] = ["rebuilding", "soft_strength", "self_trust", "letting_go", "becoming"];
export const TONES: Tone[] = ["honest", "hopeful", "gentle", "empowered", "reflective"];
export const STRUCTURES: Structure[] = ["three_line", "affirmation", "internal", "two_line", "one_line"];

// Length bucket a quote should aim for. The LLM was previously only given a
// ceiling ("under 12 words per line"), which models tend to fill rather than
// undershoot — so output clustered at the long end (2-3 lines of 8-11 words).
// Explicitly requesting a mix of short/medium/long, with a real "short" floor
// bucket, is what actually produces punchy one-liners.
export type LengthBucket = "short" | "medium" | "long";
const LENGTH_WEIGHTS: Record<LengthBucket, number> = {
  short: 0.35, // 1 line, 2-6 words OR 2 lines, <=5 words each
  medium: 0.4, // 2 lines, 6-10 words each
  long: 0.25, // 3 lines, up to 12 words each
};

function pickLengthDistribution(n: number, seed: number): LengthBucket[] {
  const buckets = (Object.keys(LENGTH_WEIGHTS) as LengthBucket[]);
  const dist: LengthBucket[] = [];
  for (const b of buckets) {
    const count = Math.max(1, Math.round(n * LENGTH_WEIGHTS[b]));
    for (let i = 0; i < count; i++) dist.push(b);
  }
  // Deterministic shuffle (same pattern as pickThemeDistribution)
  let s = seed;
  for (let i = dist.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [dist[i], dist[j]] = [dist[j], dist[i]];
  }
  return dist.slice(0, n);
}

type GenOpts = {
  count: number;
  seed?: number;
  themeBias?: Partial<Record<Theme, number>>;
  recentWindow?: number; // number of recent unique hashes to avoid
  weekday?: number; // 0-6 (Sun-Sat) for theme weights
  /** Force every generated quote into one length bucket instead of the default mix. */
  lengthMode?: LengthBucket;
};

// Very light hash for deduplication
function hashKey(lines: string[]) {
  const s = lines.join("|");
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// Post-processing: fix hyphens, dashes, capitalise "i", enforce sentence case
function cleanLines(lines: string[]): string[] {
  return lines.map(line =>
    line
      // Strip a leading markdown-bullet-style dash ("- like this") the LLM
      // sometimes emits inside JSON array items. Without this, a line like
      // "- you are learning how to return." would render on the image with
      // a literal leading dash instead of clean text.
      .replace(/^\s*[-—–]\s+/, "")
      // Remove em dashes and en dashes entirely (replace with comma or space)
      .replace(/\s*[—–]\s*/g, ", ")
      // Replace spaced hyphens: " - " → " "
      .replace(/ - /g, " ")
      // Remove ellipsis
      .replace(/\.{2,}/g, ".")
      // Replace standalone lowercase " i " (whole word) with " I "
      .replace(/\bi\b/g, "I")
      // Fix double commas from dash replacement
      .replace(/,\s*,/g, ",")
      // Collapse multiple spaces
      .replace(/  +/g, " ")
      // Sentence case: capitalise first letter
      .replace(/^[a-z]/, c => c.toUpperCase())
      .trim()
  );
}

// Pick a theme respecting optional bias weights and weekday tendencies
const romanticThemeWeights: Record<number, Partial<Record<Theme, number>>> = {
  1: { rebuilding: 0.2, self_trust: 0.1 },
  2: { soft_strength: 0.2, rebuilding: 0.1 },
  3: { self_trust: 0.2, letting_go: 0.05 },
  4: { soft_strength: 0.2, becoming: 0.05 },
  5: { letting_go: 0.15, soft_strength: 0.1 },
  6: { becoming: 0.1, soft_strength: 0.1 },
  0: { becoming: 0.1, soft_strength: 0.1 },
};

function pickThemeDistribution(opts: GenOpts): Theme[] {
  // Build a weighted list of themes for n quotes
  const weekdayBias = opts.weekday != null ? romanticThemeWeights[opts.weekday] : {};
  const combined: Partial<Record<Theme, number>> = { ...(opts.themeBias || {}), ...(weekdayBias || {}) };

  // Build weighted list
  const base = 1 / THEMES.length;
  const weights = THEMES.map(t => ({ theme: t, weight: base + (combined[t] ?? 0) }));
  const total = weights.reduce((s, w) => s + w.weight, 0);
  const normalised = weights.map(w => ({ ...w, weight: w.weight / total }));

  // Assign themes across count slots proportionally (deterministic-ish)
  const distribution: Theme[] = [];
  const slots = opts.count * 3; // ask for 3x to allow filtering

  // Simple proportional fill
  for (const { theme, weight } of normalised) {
    const n = Math.max(1, Math.round(slots * weight));
    for (let i = 0; i < n; i++) distribution.push(theme);
  }

  // Shuffle deterministically using seed (if provided)
  const seed = opts.seed ?? Date.now();
  let s = seed;
  for (let i = distribution.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [distribution[i], distribution[j]] = [distribution[j], distribution[i]];
  }

  return distribution.slice(0, slots);
}

interface RawQuote {
  theme: string;
  tone: string;
  structure: string;
  length?: string;
  lines: string[];
  tags: string[];
}

const SYSTEM_PROMPT = `You write short healing quotes for Softly Becoming, a wellness brand for women rebuilding with intention.

Voice: warm, grounded, honest. Like a wise friend, not a self-help guru. Never preachy, never cringe.
Tone range: gentle honesty, quiet empowerment, soft defiance, tender self-talk.

Rules:
- Follow the requested length bucket for EACH quote exactly (see "length" field below). Do not default to the longest option you can fit — short means genuinely short, not "3 lines that happen to be a bit shorter".
  - "short": ONE punchy line, 2-6 words. Or two very tight lines of 5 words or fewer each. This should read like a single line someone would tattoo or screenshot as a caption on its own, not a fragment of a longer thought.
  - "medium": exactly 2 lines, roughly 6-10 words each.
  - "long": exactly 3 lines, up to 12 words each.
- Use UK English (colour, honour, realise, practise).
- Always capitalise "I" when used as a pronoun.
- NEVER use hyphens between words. NEVER use em dashes or en dashes. Use commas or full stops instead.
- NEVER use ellipsis (...). End with a full stop, comma, or question mark.
- Sentence case only: capitalise the first word and proper nouns. No all-lowercase styling.
- No cliches: avoid "journey", "manifest", "universe has a plan", "everything happens for a reason", "good vibes", "live laugh love".
- No toxic positivity: it's OK to acknowledge difficulty before offering hope.
- Vary sentence structure: mix "you" statements, "I" statements, and impersonal observations.
- Each quote should feel like it could be a standalone Instagram post that someone screenshots and shares. Short quotes are just as valuable as long ones, don't pad them out.
- Return ONLY a JSON array, no other text.`;

async function callLLM(prompt: string): Promise<RawQuote[]> {
  const claudePath = process.env.CLAUDE_CLI_PATH || "claude";
  const model = process.env.CLAUDE_MODEL || "haiku";

  const fullPrompt = `${SYSTEM_PROMPT}\n\n${prompt}`;

  const { stdout } = await execFileAsync(claudePath, [
    "--print",
    "--model", model,
    "--max-turns", "1",
    fullPrompt,
  ], {
    timeout: 60_000,
    maxBuffer: 1024 * 1024,
    env: { ...process.env, HOME: process.env.HOME || "/root" },
  });

  const text = stdout.trim();

  // Extract JSON array from the response
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error(`No JSON array found in Claude response: ${text.slice(0, 200)}`);
  }

  return JSON.parse(jsonMatch[0]) as RawQuote[];
}

export async function generateQuotes(opts: GenOpts): Promise<Quote[]> {
  const themeSlots = pickThemeDistribution(opts);
  const recent = new Set<string>();
  const results: Quote[] = [];

  // Request in one batch (3x count to allow for filtering)
  const batchSize = Math.min(opts.count * 3, themeSlots.length);
  const themeRequests = themeSlots.slice(0, batchSize);

  // Length bucket per slot: either a forced single mode, or the default mix
  // (35% short / 40% medium / 25% long) so short, punchy quotes are actually
  // requested rather than left to chance against an "under 12 words" ceiling.
  const lengthSeed = (opts.seed ?? Date.now()) + 101;
  const lengthRequests = opts.lengthMode
    ? Array(batchSize).fill(opts.lengthMode)
    : pickLengthDistribution(batchSize, lengthSeed);

  const slotLines = themeRequests.map((theme, i) => `${i + 1}. theme=${theme}, length=${lengthRequests[i]}`).join("\n");

  // Build prompt asking for JSON batch
  const prompt = `Generate ${batchSize} healing quotes as a JSON array. Each object must have:
- "theme": one of ${THEMES.map(t => `"${t}"`).join(", ")}
- "tone": one of ${TONES.map(t => `"${t}"`).join(", ")}
- "structure": one of "one_line" (1 line, only valid for length="short"), "two_line" (2 lines), "three_line" (3 lines, only valid for length="long"), "affirmation" (2 lines, starts with "you are"), "internal" (2 lines, first starts with "sometimes I")
- "length": one of "short", "medium", "long" — must match the requested length for that slot below
- "lines": array of 1-3 strings (the quote lines, count must match "length" per the rules above)
- "tags": array of 2-4 string tags

Generate exactly ${batchSize} quotes, one per slot below, matching each slot's theme and length:
${slotLines}

Return only the JSON array, no other text, ${batchSize} items in the same order as the slots. Example format:
[{"theme":"rebuilding","tone":"honest","structure":"one_line","length":"short","lines":["you are not behind."],"tags":["rebuilding","healing"]},
{"theme":"soft_strength","tone":"gentle","structure":"two_line","length":"medium","lines":["you did not break yourself","you are learning how to return."],"tags":["soft_strength","healing"]}]`;

  let rawQuotes: RawQuote[] = [];
  try {
    rawQuotes = await callLLM(prompt);
  } catch (err) {
    console.error("Quote generation failed:", err);
    return [];
  }

  for (const raw of rawQuotes) {
    if (results.length >= opts.count) break;

    // Validate theme/tone/structure
    const theme = THEMES.includes(raw.theme as Theme) ? (raw.theme as Theme) : THEMES[0];
    const tone = TONES.includes(raw.tone as Tone) ? (raw.tone as Tone) : "gentle";
    const structure = STRUCTURES.includes(raw.structure as Structure) ? (raw.structure as Structure) : "two_line";

    // Allow genuine single-line quotes through (previously hard-rejected here,
    // which silently discarded any short "one_line" quote the model produced).
    if (!Array.isArray(raw.lines) || raw.lines.length < 1) continue;

    // Post-process: fix hyphens, "i" capitalisation, UK spelling
    const cleaned = cleanLines(raw.lines).map(l => toUK(l));

    // Quality guard
    const guarded = guardQuote(cleaned);
    if (!guarded.ok) continue;

    // Deduplication
    const key = hashKey(guarded.lines);
    if (recent.has(key)) continue;
    recent.add(key);
    if (opts.recentWindow && recent.size > opts.recentWindow) {
      recent.delete(recent.values().next().value as string);
    }

    const tags = Array.isArray(raw.tags) ? raw.tags : [];

    results.push({
      id: nanoid(10),
      theme,
      tone,
      structure,
      lines: guarded.lines,
      tags: [...new Set([tone, theme, ...themeTags[theme], ...tags])],
    });
  }

  return results;
}
