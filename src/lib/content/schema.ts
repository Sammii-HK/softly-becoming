export type Format = "quote" | "affirmation" | "prompt" | "question" | "checkin";
export const FORMATS: Format[] = ["quote", "affirmation", "prompt", "question", "checkin"];

export interface Item {
  id: string;
  format: Format;
  /** One to three short lines. Quotes and affirmations are shown line by line on graphics. */
  lines: string[];
  /** Optional theme tag: starting_again, rest, boundaries, self_trust, letting_go, ordinary_days, ... */
  theme?: string;
  /** Provenance: who wrote it, so nothing ships under a false label. */
  source: "hand" | "model" | "legacy";
}

export const text = (i: Item) => i.lines.join(" ");
