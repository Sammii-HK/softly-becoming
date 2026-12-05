// Every pin the feeds can release, with the exact moment each one is released. Pure: the same clock gives the same feed.
// Three kinds: a line from the bank (affirmation, prompt, question, quote), a product pin from the shop's own listing text, and a
// dated New or Full Moon pin whose date, time and sign come from the ephemeris (never typed in).
import bankJson from "../../../data/pinterest/bank.json";
import { LISTINGS, type Listing } from "../etsy/listings";
import { forStore } from "../store/copy";
import { moonEventsForYear, type MoonEvent } from "../journal/moon";
import { DECK, PROMPT_PACKS, type Bank, type BankPin } from "./bank";
import { DAY_MS, FEED_START_MS, FEED_WINDOW, HOUR_MS, PIN_BOARDS, SITE, getBoard, type PinBoardConfig } from "./boards";

export const MOON_PACK_ID = "sb-moon-journal-2027";
/** A moon pin goes out this long before its moon, and leaves the feed a day after it. Sixteen days, so the feed is never empty between moons (they are up to about 16 days apart). */
export const MOON_LEAD_MS = 16 * DAY_MS;
export const MOON_YEARS = [2026, 2027];

export interface Pin {
  id: string;
  board: string;
  kind: "line" | "product" | "moon";
  title: string;
  description: string;
  /** Large text on the card. */
  head: string[];
  /** Smaller text under it. */
  sub: string[];
  /** Product page this pin sends people to, or null for the board's fallback page. */
  packId: string | null;
  releaseMs: number;
  expireMs: number | null;
  /** Position on its board; the card's colour and layout rotate with it so neighbours never match. */
  n: number;
}

const bank = bankJson as unknown as Bank;
const clip = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}.`);
const lineText = (p: BankPin) => p.lines.join(" ");

/** When the nth pin of a perDay board is released. */
export function releaseMs(board: PinBoardConfig, n: number): number {
  const slot = n % board.perDay;
  return FEED_START_MS + Math.floor(n / board.perDay) * DAY_MS + (board.hourUtc - 9) * HOUR_MS + slot * (24 / board.perDay) * HOUR_MS;
}

function describeLine(board: string, p: BankPin, n: number): string {
  const t = lineText(p);
  if (p.fromPack === DECK.packId) return `${t} One of the cards in the ${DECK.name}: printable affirmation cards from Softly Becoming.`;
  const pack = Object.values(PROMPT_PACKS).find((x) => x.packId === p.fromPack);
  if (pack) return `${t} A journalling prompt from the ${pack.name}: printable prompts for reflection, from Softly Becoming.`;
  if (board === "affirmations") return `${t} ${["A gentle affirmation to keep somewhere you will see it.", "A short affirmation for starting again, from Softly Becoming."][n % 2]}`;
  if (board === "journal-prompts") return `${t} ${p.format === "question" ? "A reflection question to journal on." : "A journalling prompt to write from."} From Softly Becoming.`;
  return `${t} ${["A quiet quote from Softly Becoming.", "A gentle quote about the ordinary days, from Softly Becoming."][n % 2]}`;
}

export function linePins(board: PinBoardConfig): Pin[] {
  return (bank.boards[board.slug]?.pins ?? []).map((p, n) => ({
    id: `${board.slug}-${p.id}`, board: board.slug, kind: "line" as const,
    title: clip(lineText(p), 100), description: describeLine(board.slug, p, n),
    head: p.lines, sub: [], packId: p.fromPack ?? null, releaseMs: releaseMs(board, n), expireMs: null, n,
  }));
}

/** Listings that are in the shop and need nothing checked first. */
export const SHOP_LISTINGS: Listing[] = LISTINGS.filter((l) => !l.needsCheck);

/** Up to three pins per product (what it is, what is inside, how it works), taken in rounds so no two neighbours are the same product. */
export function productPins(board: PinBoardConfig): Pin[] {
  const angles: ((l: Listing) => Omit<Pin, "id" | "board" | "kind" | "packId" | "releaseMs" | "expireMs" | "n"> | null)[] = [
    (l) => ({ title: clip(l.name, 100), description: `${forStore(l.intro)} A digital download from the Softly Becoming shop, for personal use.`, head: [l.name], sub: [forStore(l.intro)] }),
    (l) => ({ title: clip(`${l.name}: what is inside`, 100), description: `What is inside ${l.name}: ${l.includes.slice(0, 3).map(forStore).join("; ")}. A digital download for personal use.`, head: [l.name], sub: l.includes.slice(0, 3).map(forStore) }),
    (l) => (l.details[0] && l.details[0].length >= 40 ? { title: clip(`${l.name}: how it works`, 100), description: `${forStore(l.details[0])} ${l.name} is a digital download from the Softly Becoming shop.`, head: [l.name], sub: [forStore(l.details[0])] } : null),
  ];
  const out: Pin[] = [];
  angles.forEach((angle, a) => {
    for (const l of SHOP_LISTINGS) {
      const made = angle(l);
      if (!made) continue;
      const n = out.length;
      out.push({ ...made, id: `${board.slug}-${l.key}-${a}`, board: board.slug, kind: "product", packId: `sb-${l.key}`, releaseMs: releaseMs(board, n), expireMs: null, n });
    }
  });
  return out;
}

const ukDate = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const ukTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false });
/** "Thursday 7 January 2027" and "20:25 UK time" for an exact moment. */
export function ukWhen(at: Date): { date: string; time: string } {
  return { date: ukDate.format(at).replace(",", ""), time: `${ukTime.format(at)} UK time` };
}

export function moonPin(board: PinBoardConfig, e: MoonEvent, n: number): Pin {
  const name = e.kind === "new" ? "New Moon" : "Full Moon";
  const { date, time } = ukWhen(e.at);
  const day = Math.floor(e.at.getTime() / DAY_MS) * DAY_MS;
  return {
    id: `${board.slug}-${e.kind}-${e.at.toISOString().slice(0, 10).replace(/-/g, "")}`, board: board.slug, kind: "moon",
    title: `${name} in ${e.sign}, ${date.split(" ").slice(1).join(" ")}`,
    description: `The ${name} is in ${e.sign} on ${date} at ${time}. Dates, times and signs are calculated from an astronomical ephemeris. The Moon Phase Journal 2027 has a reflection page for every New Moon and Full Moon of 2027.`,
    head: [name, `in ${e.sign}`], sub: [date, time], packId: MOON_PACK_ID,
    releaseMs: Math.max(FEED_START_MS + (board.hourUtc - 9) * HOUR_MS, day - MOON_LEAD_MS + board.hourUtc * HOUR_MS), expireMs: e.at.getTime() + DAY_MS, n,
  };
}

export function moonPins(board: PinBoardConfig): Pin[] {
  const events = MOON_YEARS.flatMap((y) => moonEventsForYear(y)).filter((e) => e.at.getTime() + DAY_MS > FEED_START_MS);
  return events.map((e, n) => moonPin(board, e, n));
}

export function allPins(board: PinBoardConfig): Pin[] {
  return board.kind === "lines" ? linePins(board) : board.kind === "products" ? productPins(board) : moonPins(board);
}

/** The pins a board shows now: released, not yet expired, the newest FEED_WINDOW of them, newest first. */
export function feedPins(board: PinBoardConfig, nowMs: number): Pin[] {
  return allPins(board)
    .filter((p) => p.releaseMs <= nowMs && (p.expireMs === null || nowMs < p.expireMs))
    .sort((a, b) => b.releaseMs - a.releaseMs || b.n - a.n)
    .slice(0, FEED_WINDOW);
}

/** Looks a pin up by its id (for the image route). */
export function pinById(id: string): Pin | null {
  for (const board of PIN_BOARDS) if (id.startsWith(`${board.slug}-`)) return allPins(board).find((p) => p.id === id) ?? null;
  return null;
}

/** Where a pin sends people, with campaign tags so the shop can see what Pinterest brought. */
export function pinLink(pin: Pin): string {
  const path = pin.packId ? `/shop/${pin.packId}` : getBoard(pin.board)?.fallbackPath ?? "/shop";
  return `${SITE}${path}?utm_source=pinterest&utm_medium=rss&utm_campaign=${pin.board}&utm_content=${encodeURIComponent(pin.id)}`;
}
export const pinImageUrl = (pin: Pin) => `${SITE}/pinterest/pin/${encodeURIComponent(pin.id)}.png`;

/** Pins left to release on a line or product board after `nowMs` (the runway), and the day it runs out. */
export function runway(board: PinBoardConfig, nowMs: number): { left: number; lastReleaseMs: number | null } {
  const all = allPins(board);
  return { left: all.filter((p) => p.releaseMs > nowMs).length, lastReleaseMs: all.length ? Math.max(...all.map((p) => p.releaseMs)) : null };
}
