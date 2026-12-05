// The Softly Becoming Pinterest boards. One RSS feed per board (Pinterest's "Auto-publish" connects one feed to one board),
// served at /pinterest/{slug}.xml, the same shape as Lunary's lunary.app/pinterest/{board}.xml.
export const SITE = "https://www.softlybecoming.uk";

/** The first pin of every board is released at this moment (09:00 UTC). Nothing is dated before it. */
export const FEED_START_MS = Date.UTC(2026, 11, 5, 9, 0, 0);
export const DAY_MS = 24 * 60 * 60 * 1000;
export const HOUR_MS = 60 * 60 * 1000;

/** How many of the newest released pins a feed shows. Small on purpose: Pinterest turns every item it has not seen into a pin, so connecting never dumps a backlog (at most this many per board), and a missed day or two is still covered. */
export const FEED_WINDOW = 3;

export type BoardKind = "lines" | "products" | "moon";

export interface PinBoardConfig {
  slug: string;
  kind: BoardKind;
  /** Name to give the board when it is created in Pinterest. */
  boardName: string;
  feedTitle: string;
  feedDescription: string;
  /** New pins released per day (lines and products). The moon board is dated by its events instead. */
  perDay: number;
  /** Hour (UTC) the day's first pin is released, staggered so the boards do not all publish at once. */
  hourUtc: number;
  /** Where a line pin sends people when it has no product of its own. */
  fallbackPath: string;
}

export const PIN_BOARDS: PinBoardConfig[] = [
  {
    slug: "affirmations", kind: "lines", boardName: "Gentle Affirmations", perDay: 1, hourUtc: 9,
    feedTitle: "Softly Becoming: gentle affirmations",
    feedDescription: "Short, gentle affirmations for starting again, from Softly Becoming.",
    fallbackPath: "/shop/sb-affirmation-deck",
  },
  {
    slug: "journal-prompts", kind: "lines", boardName: "Journal Prompts for Starting Again", perDay: 1, hourUtc: 11,
    feedTitle: "Softly Becoming: journalling prompts",
    feedDescription: "Journalling prompts and reflection questions from Softly Becoming.",
    fallbackPath: "/shop",
  },
  {
    slug: "quotes", kind: "lines", boardName: "Gentle Quotes", perDay: 1, hourUtc: 13,
    feedTitle: "Softly Becoming: gentle quotes",
    feedDescription: "Quiet quotes about beginning again, rest and ordinary days, from Softly Becoming.",
    fallbackPath: "/shop",
  },
  {
    slug: "printables", kind: "products", boardName: "Printable Journals and Planners", perDay: 1, hourUtc: 15,
    feedTitle: "Softly Becoming: printables and digital journals",
    feedDescription: "Printable prompt packs, affirmation cards, trackers and digital journals from the Softly Becoming shop.",
    fallbackPath: "/shop",
  },
  {
    slug: "moon-journal", kind: "moon", boardName: "Moon Phase Journal", perDay: 1, hourUtc: 9,
    feedTitle: "Softly Becoming: new and full moons",
    feedDescription: "Dates of the coming New and Full Moons, calculated from an astronomical ephemeris, with the Moon Phase Journal 2027.",
    fallbackPath: "/shop/sb-moon-journal-2027",
  },
];

export const BOARD_SLUGS = PIN_BOARDS.map((b) => b.slug);
export const getBoard = (slug: string): PinBoardConfig | null => PIN_BOARDS.find((b) => b.slug === slug) ?? null;
