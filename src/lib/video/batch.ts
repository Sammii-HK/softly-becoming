import type { Item, Format } from "../content/schema";
import { THEMES } from "./typed-card";

export interface Slot { day: number; item: Item; theme: string }

const ORDER: Format[] = ["quote", "question", "affirmation", "prompt", "checkin"];

/**
 * Plan a run of daily cards: formats take turns, so no two days in a row use the same format;
 * colours rotate so no two in a row match; no item is used twice.
 */
export function planBatch(items: Item[], days: number, themes = Object.keys(THEMES), formats = ORDER): Slot[] {
  const pools = new Map<Format, Item[]>();
  for (const f of formats) pools.set(f, items.filter((i) => i.format === f));
  const slots: Slot[] = [];
  let fi = 0;
  let ti = 0;
  for (let day = 1; day <= days; day++) {
    let item: Item | undefined;
    for (let tries = 0; tries < formats.length && !item; tries++) {
      const pool = pools.get(formats[fi % formats.length])!;
      item = pool.shift();
      fi++;
    }
    if (!item) break; // nothing left in any format
    slots.push({ day, item, theme: themes[ti++ % themes.length] });
  }
  return slots;
}
