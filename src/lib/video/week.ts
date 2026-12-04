import type { Format, Item } from "../content/schema";
import { specificity } from "../content/rules";
import { text } from "../content/schema";
import { similarity } from "../content/dedupe";
import { lookAt, type Look } from "./variety";

export interface Planned { day: number; item: Item; look: Look; counter: number }
const ORDER: Format[] = ["quote", "question", "affirmation", "prompt", "quote", "checkin"];

/** Topics the weekly writer rotates through, so each week asks Haiku for something different. */
export const TOPICS = ["rest", "starting again", "boundaries", "self trust", "letting go", "ordinary days", "being kind to yourself", "small joys", "change", "patience", "asking for help", "enough"];
export const topicFor = (counter: number) => TOPICS[Math.floor(counter / 7) % TOPICS.length];

export function formatsFor(days: number, counter: number): Format[] {
  return Array.from({ length: days }, (_, i) => ORDER[(counter + i) % ORDER.length]);
}

/**
 * Pick `days` cards. Formats take turns, nothing already used (or too close to something used) is picked,
 * and the card's look comes from its running number so it never repeats a neighbour.
 */
export function planWeek(pool: Item[], usedTexts: string[], days: number, counter: number): Planned[] {
  const taken = [...usedTexts];
  const free = (it: Item) => !taken.some((t) => similarity(t, text(it)) >= 0.55);
  const out: Planned[] = [];
  for (const [i, fmt] of formatsFor(days, counter).entries()) {
    const best = pool.filter((it) => it.format === fmt && free(it)).sort((a, b) => specificity(b) - specificity(a))[0]
      ?? pool.filter((it) => free(it)).sort((a, b) => specificity(b) - specificity(a))[0]; // another format beats an empty day
    if (!best) break;
    taken.push(text(best));
    out.push({ day: i + 1, item: best, look: lookAt(counter + i), counter: counter + i });
  }
  return out;
}
