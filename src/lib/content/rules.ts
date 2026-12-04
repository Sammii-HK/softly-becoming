import { Format, Item, text } from "./schema";

// Hard rules: any issue here means the item does not ship. Same rules as the old quote prompt, now enforced in code.
const US_SPELLING = /\b(color|colors|favorite|realize|realized|center|behavior|neighbor|honor|journaling|apologize|organize|recognize|cozy|gray|mom)\b/i;
const CLICHES = [
  /\bjourney\b/i, /\bmanifest(ing|ation)?\b/i, /\buniverse\b/i, /everything happens for a reason/i, /good vibes?/i,
  /live,? laugh,? love/i, /you are enough/i, /healing is not linear/i, /trust the process/i, /high vibration/i,
  /\bhustle\b/i, /boss babe/i, /\bblessed\b/i, /you got this/i, /best version of (you|yourself|me|myself)/i,
  /everything you need is already within/i,
];
const TREATMENT_CLAIMS = /\b(cure|cures|cured|treat|treats|treatment|diagnos\w*|therapy|therapist|medication|clinical|depression|anxiety disorder|ptsd)\b/i;

const LIMITS: Record<Format, { maxWords: number; maxLines: number }> = {
  quote: { maxWords: 28, maxLines: 3 },
  affirmation: { maxWords: 16, maxLines: 2 },
  prompt: { maxWords: 26, maxLines: 2 },
  question: { maxWords: 20, maxLines: 2 },
  checkin: { maxWords: 14, maxLines: 1 },
};

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

export function checkItem(item: Item): string[] {
  const issues: string[] = [];
  const t = text(item);
  const lim = LIMITS[item.format];
  if (!item.lines.length || item.lines.some((l) => !l.trim())) issues.push("empty line");
  if (item.lines.length > lim.maxLines) issues.push(`more than ${lim.maxLines} lines`);
  if (words(t).length > lim.maxWords) issues.push(`more than ${lim.maxWords} words`);
  if (/[–—]/.test(t)) issues.push("dash (use commas or full stops)");
  if (/\w-\w/.test(t) || / - /.test(t)) issues.push("hyphen between words");
  if (/\.\.\.|…/.test(t)) issues.push("ellipsis");
  if (US_SPELLING.test(t)) issues.push("US spelling");
  for (const c of CLICHES) if (c.test(t)) issues.push(`cliche: ${t.match(c)?.[0]}`);
  if (TREATMENT_CLAIMS.test(t)) issues.push("treatment or clinical claim");
  if (!/[.?!]["\u201d']?\s*$/.test(t)) issues.push("does not end with punctuation");
  if (/\bi\b/.test(t)) issues.push('lowercase "i"');
  if (item.lines.some((l) => /^[a-z]/.test(l.trim()))) issues.push("line does not start with a capital");
  if (item.format === "affirmation" && !/^I\b/.test(item.lines[0].trim())) issues.push('affirmation must start with "I"');
  if ((item.format === "question" || item.format === "checkin") && !/\?\s*$/.test(t)) issues.push("must end with a question mark");
  if ((item.format === "quote" || item.format === "affirmation" || item.format === "prompt") && /\?\s*$/.test(t)) issues.push("should not be a question");
  if (/\b(girl|girls|ladies|queen|babe|sis)\b/i.test(t)) issues.push("gendered address (brand is for everyone)");
  return issues;
}

// Soft score used only to rank: concrete, small, specific images beat abstract slogans.
const CONCRETE = /\b(kettle|window|door|morning|evening|tea|coffee|coat|shoes|bed|table|rain|light|room|kitchen|tuesday|monday|sunday|washing|dishes|walk|street|phone|letter|chair|candle|bath|garden|moon|sky|keys|bag|dress|dressed|breakfast|sofa|blanket|page|pen|notebook|desk|train|bus|stairs)\b/i;
const ABSTRACT = /\b(growth|energy|alignment|abundance|purpose|potential|transformation|authentic|empower\w*|resilien\w*)\b/i;

export function specificity(item: Item): number {
  const t = text(item);
  let s = 0;
  if (CONCRETE.test(t)) s += 2;
  if (/\b\d+\b|\b(today|tonight|this week|this morning|tomorrow)\b/i.test(t)) s += 1;
  if (ABSTRACT.test(t)) s -= 2;
  if (words(t).length <= 12) s += 1;
  return s;
}
