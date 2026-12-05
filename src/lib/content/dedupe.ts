import { Item, text } from "./schema";

const STOP = new Set(["a", "an", "the", "and", "or", "to", "of", "in", "on", "is", "are", "it", "you", "your", "i", "my", "me", "that", "this", "be", "for", "with", "as", "at", "can", "do", "not"]);

export function tokens(s: string): Set<string> {
  return new Set(
    s.toLowerCase().replace(/n['\u2019]t\b/g, " not").replace(/['\u2019]/g, "").replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)),
  );
}

export function similarity(a: string, b: string): number {
  const A = tokens(a);
  const B = tokens(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

/** The nearest existing item at or above the threshold, if any. */
export function nearest(item: Item, corpus: Item[], threshold = 0.55): { item: Item; score: number } | null {
  let best: { item: Item; score: number } | null = null;
  for (const c of corpus) {
    if (c.id === item.id) continue;
    const score = similarity(text(item), text(c));
    if (score >= threshold && (!best || score > best.score)) best = { item: c, score };
  }
  return best;
}

const W = (s: string) => s.toLowerCase().replace(/n['\u2019]t\b/g, " not").replace(/['\u2019]/g, "").replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean);

/** Word by word edit distance: how many words would have to change to turn one line into the other. */
export function wordDistance(a: string, b: string): number {
  const x = W(a), y = W(b);
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 0; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return d[x.length][y.length];
}

/** Longest run of words the two lines share, in the same order. */
export function longestRun(a: string, b: string): number {
  return runs(a, b).len;
}

/** The longest shared run, and how many of its words carry meaning (not "is", "the", "to"...). */
function runs(a: string, b: string): { len: number; content: number } {
  const x = W(a), y = W(b);
  let best = { len: 0, content: 0 };
  const prev: number[] = Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i++) {
    let diag = 0;
    for (let j = 1; j <= y.length; j++) {
      const keep = prev[j];
      prev[j] = x[i - 1] === y[j - 1] ? diag + 1 : 0;
      if (prev[j] >= 4) {
        const run = x.slice(i - prev[j], i);
        const content = run.filter((w) => !STOP.has(w)).length;
        if (prev[j] > best.len || (prev[j] === best.len && content > best.content)) best = { len: prev[j], content };
      }
      diag = keep;
    }
  }
  return best;
}

/**
 * Too close to post within a month of each other: the same line with a word or two changed, four words in a row in common,
 * the same opening, or mostly the same words. (Sammii, 4 Dec 2026: "not the same thing with 1 or 2 words difference".)
 */
export function nearDuplicate(a: string, b: string): boolean {
  const x = W(a), y = W(b);
  if (!x.length || !y.length) return false;
  if (wordDistance(a, b) <= 2 && Math.max(x.length, y.length) <= 14) return true;
  const run = runs(a, b);
  // Four words in a row (five when both lines start with the same word, like the "I am allowed to" openers), at least two meaningful.
  const minRun = x[0] === y[0] ? 5 : 4;
  if (run.len >= minRun && run.content >= 2) return true;
  const open = x[0] === "i" ? 5 : 4; // "I am allowed to" starts half of all affirmations, so they need a longer shared opening to count
  if (x.length >= open && y.length >= open && x.slice(0, open).join(" ") === y.slice(0, open).join(" ")) return true;
  return similarity(a, b) >= 0.45;
}
