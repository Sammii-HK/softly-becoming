// Lightweight, deterministic content linting/repair for quotes & captions.

type GuardResult = { ok: boolean; lines: string[]; reasons: string[] };

const bannedPunctuation = /[—–]/g; // no em/en dashes
const shouty = /!{2,}/;           // avoid shouting
const medicalClaims = /\b(diagnosed|cure|clinical|therapy|ptsd|depression|anxiety disorder)\b/i;
const traumaSpecifics = /\b(assault|abuse|self\-harm|suicide)\b/i;

function normaliseQuotes(lines: string[]): string[] {
  return lines.map(l =>
    l
      // Strip a leading markdown-bullet-style dash ("- like this"). Without
      // this a literal "-" renders at the start of the line on the image
      // instead of clean text — this is the root cause of the "dashes
      // instead of spaces" rendering bug.
      .replace(/^\s*[-—–]\s+/, "")
      // Replace em/en dashes with comma-space (not hyphen)
      .replace(/\s*[—–]\s*/g, ", ")
      // Remove spaced hyphens
      .replace(/ - /g, " ")
      // Remove ellipsis
      .replace(/\.{2,}/g, ".")
      // Fix double commas
      .replace(/,\s*,/g, ",")
      // Sentence case
      .replace(/^[a-z]/, c => c.toUpperCase())
      .trim()
  );
}

function hasVerb(line: string) {
  // very simple heuristic: contains a verb-ish lead (you/let/keep/take/choose/start/begin/stay/allow/can/are) or present participle with aux
  return /^(you|let|keep|take|choose|start|begin|stay|allow|can|are|you're)\b/i.test(line);
}

function middleNeedsVerb(l2: string) {
  // Only hydrate very short fragment lines. Don't touch lines that already
  // form a complete thought (5+ words are almost always fine on their own).
  if (l2.split(" ").length > 5) return false;
  // "the" removed — too aggressive, catches normal sentences like "The rebuilding is quiet"
  return /^(one|two|quiet|gentle|soft)\b/i.test(l2) && !hasVerb(l2);
}

function hydrateImperative(line: string): string {
  if (!middleNeedsVerb(line)) return line;
  const verbs = ["take","keep","choose","start","begin","set","allow","move"];
  const v = verbs[Math.floor(Math.random() * verbs.length)];
  return `${v} ${line}`;
}

function tooManyDependents(lines: string[]) {
  const joined = lines.join(" ");
  const count = (joined.match(/\b(as|while)\b/g) || []).length;
  return count >= 2;
}

export function guardQuote(raw: string[]): GuardResult {
  const reasons: string[] = [];
  let lines = normaliseQuotes(raw);

  // safety filters
  const joined = lines.join(" ");
  if (medicalClaims.test(joined)) reasons.push("medical_claims");
  if (traumaSpecifics.test(joined)) reasons.push("trauma_specifics");
  if (shouty.test(joined)) reasons.push("shouty_punctuation");

  // readability & rhythm
  if (tooManyDependents(lines)) reasons.push("flat_rhythm");

  // imperative hydration for middle line (three_line only heuristic: length 3)
  if (lines.length === 3) {
    lines[1] = hydrateImperative(lines[1]);
  }

  // terminal punctuation: ensure '.', except "love," and "me."
  lines = lines.map(l => {
    if (l.endsWith(".") || l.endsWith(",") || l.endsWith("?")) return l;
    // preserve 'love,' style in letters
    if (/^(love|me),?$/i.test(l)) return l.endsWith(",") ? l : `${l},`;
    return `${l}.`;
  });

  // fail if any hard safety issues
  const hardFail = reasons.some(r => ["medical_claims","trauma_specifics"].includes(r));
  // soft fails (we'll let the generator try another option upstream)
  const ok = !hardFail && !reasons.includes("flat_rhythm");

  return { ok, lines, reasons };
}
