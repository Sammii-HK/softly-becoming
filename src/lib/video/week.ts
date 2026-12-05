import type { Format, Item } from "../content/schema";
import { specificity } from "../content/rules";
import { text } from "../content/schema";
import { nearDuplicate, similarity } from "../content/dedupe";
import { lookAt, type Look } from "./variety";

export interface Planned { day: number; item: Item; look: Look; counter: number }
const ORDER: Format[] = ["quote", "question", "affirmation", "prompt", "quote", "checkin"];

/** Topics the weekly writer rotates through, so each week asks Haiku for something different. */
export const TOPICS = ["rest", "starting again", "boundaries", "self trust", "letting go", "ordinary days", "being kind to yourself", "small joys", "change", "patience", "asking for help", "enough"];
export const topicFor = (counter: number) => TOPICS[Math.floor(counter / 7) % TOPICS.length];

export const THREADS_ORDER: Format[] = ["question", "quote", "prompt", "checkin", "affirmation", "question"]; // conversation first: Threads rewards replies

export function formatsFor(days: number, counter: number, order: Format[] = ORDER): Format[] {
  return Array.from({ length: days }, (_, i) => order[(counter + i) % order.length]);
}

/**
 * Pick `days` cards. Formats take turns, nothing already used (or too close to something used) is picked,
 * and the card's look comes from its running number so it never repeats a neighbour.
 */
export function planWeek(pool: Item[], recentTexts: string[], oldTexts: string[], days: number, counter: number, order: Format[] = ORDER): Planned[] {
  const taken = [...recentTexts];
  const opening = (t: string) => t.toLowerCase().split(/\s+/).slice(0, 2).join(" ");
  const week: string[] = [];
  const free = (it: Item) => {
    const t = text(it);
    return !taken.some((u) => nearDuplicate(u, t)) && !oldTexts.some((u) => similarity(u, t) >= 0.9) // after the window only a near identical repeat is blocked: a banked near copy is good again && !week.some((w) => opening(w) === opening(t));
  };
  const out: Planned[] = [];
  for (const [i, fmt] of formatsFor(days, counter, order).entries()) {
    const best = pool.filter((it) => it.format === fmt && free(it)).sort((a, b) => specificity(b) - specificity(a))[0]
      ?? pool.filter((it) => free(it)).sort((a, b) => specificity(b) - specificity(a))[0]; // another format beats an empty day
    if (!best) break;
    taken.push(text(best));
    week.push(text(best));
    out.push({ day: i + 1, item: best, look: lookAt(counter + i), counter: counter + i });
  }
  return out;
}
