// The bank of lines the Pinterest feeds draw from. Built ahead of time by scripts/build-pinterest-bank.ts from the content corpus,
// committed as data/pinterest/bank.json, and only ever read at request time (no model, no network, nothing written on the fly).
import { checkItem, specificity } from "../content/rules";
import { nearDuplicate, nearest } from "../content/dedupe";
import { text, type Item } from "../content/schema";

export interface BankPin {
  id: string;
  format: Item["format"];
  lines: string[];
  theme?: string;
  source: Item["source"];
  /** Set when the line is taken from a product the shop sells: the pin says so and links to that product. */
  fromPack?: string;
}
export interface BankBoard { pins: BankPin[]; held: { id: string; reason: string }[] }
export interface Bank { boards: Record<string, BankBoard> }

/** The three prompt packs, by the theme tag their prompts carry in the corpus. */
export const PROMPT_PACKS: Record<string, { packId: string; name: string }> = {
  rebuilding: { packId: "sb-rebuilding-prompts", name: "Rebuilding Prompt Pack" },
  self_trust: { packId: "sb-self-trust-prompts", name: "Self Trust Prompt Pack" },
  letting_go: { packId: "sb-letting-go-prompts", name: "Letting Go Prompt Pack" },
};
export const DECK = { packId: "sb-affirmation-deck", name: "Gentle Affirmation Deck", size: 32 };

/**
 * The paid products ARE the corpus (the deck is the first 32 affirmations, each prompt pack is every prompt with its theme), so a free pin of
 * every line would give the product away. A pin may preview a few: the same number the free starter sampler shows (8 cards, 6 prompts).
 */
export const PREVIEW_CAP = { deck: 8, pack: 6 };

const opening = (i: Item) => text(i).toLowerCase().split(/\s+/).slice(0, 2).join(" ");

/** Strongest first, but never the same opening or the same format twice running when there is any alternative. */
export function spread(items: Item[]): Item[] {
  const left = [...items].sort((a, b) => specificity(b) - specificity(a) || a.id.localeCompare(b.id));
  const out: Item[] = [];
  while (left.length) {
    const prev = out.slice(-2);
    let at = left.findIndex((c) => !prev.some((p) => opening(p) === opening(c)) && !(prev.length && prev[prev.length - 1].format === c.format));
    if (at < 0) at = left.findIndex((c) => !prev.some((p) => opening(p) === opening(c)));
    out.push(...left.splice(at < 0 ? 0 : at, 1));
  }
  return out;
}

/** Keeps a line only if it passes the house rules and is not a near copy of one already kept on the board. Close calls are held, not lost. */
function vet(candidates: Item[]): { kept: Item[]; held: { id: string; reason: string }[] } {
  const kept: Item[] = [];
  const held: { id: string; reason: string }[] = [];
  for (const item of candidates) {
    const issues = checkItem(item);
    const close = kept.find((k) => nearDuplicate(text(k), text(item))) ?? nearest(item, kept)?.item;
    if (issues.length) held.push({ id: item.id, reason: issues.join("; ") });
    else if (close) held.push({ id: item.id, reason: `too close to ${close.id}` });
    else kept.push(item);
  }
  return { kept, held };
}

const toPin = (i: Item, fromPack?: string): BankPin => ({ id: i.id, format: i.format, lines: i.lines, ...(i.theme ? { theme: i.theme } : {}), source: i.source, ...(fromPack ? { fromPack } : {}) });

export function buildBank(corpus: Item[]): Bank {
  const real = corpus.filter((i) => i.source !== "legacy");
  const ids = new Set<string>();
  for (const i of real) {
    if (ids.has(i.id)) throw new Error(`duplicate item id ${i.id}`);
    ids.add(i.id);
  }
  const bank: Bank = { boards: {} };

  // Affirmations: the first 32 are the deck. Preview a few of those; anything written after the deck is free to use whole.
  const affirmations = real.filter((i) => i.format === "affirmation");
  const inDeck = new Set(affirmations.slice(0, DECK.size).map((i) => i.id));
  const deckOnes = spread(vet(affirmations.filter((i) => inDeck.has(i.id))).kept).slice(0, PREVIEW_CAP.deck);
  const afterDeck = vet(affirmations.filter((i) => !inDeck.has(i.id))).kept;
  const affirmVet = vet([...deckOnes, ...afterDeck]);
  const affirmOrder = spread(affirmVet.kept);
  bank.boards.affirmations = {
    pins: affirmOrder.map((i) => toPin(i, inDeck.has(i.id) ? DECK.packId : undefined)),
    held: [...affirmVet.held, ...affirmations.filter((i) => inDeck.has(i.id) && !deckOnes.some((d) => d.id === i.id)).map((i) => ({ id: i.id, reason: "kept for the paid deck (preview cap)" }))],
  };

  // Prompts and questions: three packs preview six prompts each; unthemed prompts and every question are free.
  const prompts = real.filter((i) => i.format === "prompt" || i.format === "question");
  const heldP: { id: string; reason: string }[] = [];
  const pool: { item: Item; pack?: string }[] = [];
  for (const [theme, pack] of Object.entries(PROMPT_PACKS)) {
    const mine = prompts.filter((i) => i.format === "prompt" && i.theme === theme);
    const { kept, held } = vet(mine);
    heldP.push(...held);
    const shown = spread(kept).slice(0, PREVIEW_CAP.pack);
    heldP.push(...kept.filter((k) => !shown.includes(k)).map((k) => ({ id: k.id, reason: "kept for the paid pack (preview cap)" })));
    pool.push(...shown.map((item) => ({ item, pack: pack.packId })));
  }
  const free = prompts.filter((i) => !(i.format === "prompt" && i.theme && PROMPT_PACKS[i.theme]));
  const packOnes = pool.map((p) => p.item);
  const promptVet = vet([...packOnes, ...free]);
  heldP.push(...promptVet.held);
  const packOf = new Map(pool.map((p) => [p.item.id, p.pack]));
  bank.boards["journal-prompts"] = { pins: spread(promptVet.kept).map((i) => toPin(i, packOf.get(i.id))), held: heldP };

  const q = vet(real.filter((i) => i.format === "quote"));
  bank.boards.quotes = { pins: spread(q.kept).map((i) => toPin(i)), held: q.held };
  return bank;
}
