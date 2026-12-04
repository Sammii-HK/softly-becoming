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
