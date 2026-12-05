// The store range: the Etsy listings, mapped onto the shop's Stripe model (product metadata packId + totalImages + unit,
// one personal price). Prices equal the Etsy proposals: the store pays no Etsy fees, so it keeps a little more per sale.
import { LISTINGS, type Listing } from "../etsy/listings";

export interface StoreProduct {
  packId: string; name: string; series: string; unit: string; count: number; description: string; pricePence: number;
  zip: { kind: "pdf" | "zip"; path: string }; cover: string; listing: Listing;
}

const SERIES: Record<string, string> = {
  "moon-journal-2027": "printables", "affirmation-deck": "printables", "rebuilding-prompts": "printables", "self-trust-prompts": "printables",
  "letting-go-prompts": "printables", "tracker-30-day": "printables", "daily-reflection-pad": "printables",
  "goodnotes-journal": "digital-journals", "goodnotes-stickers": "digital-downloads", "phone-wallpapers": "digital-downloads",
};
const UNITS: Record<string, [string, number]> = {
  "moon-journal-2027": ["moon pages", 25], "affirmation-deck": ["cards", 32], "rebuilding-prompts": ["prompts", 24], "self-trust-prompts": ["prompts", 24],
  "letting-go-prompts": ["prompts", 24], "tracker-30-day": ["day tracker", 30], "daily-reflection-pad": ["daily pages", 31],
  "goodnotes-journal": ["pages", 84], "goodnotes-stickers": ["stickers", 24], "phone-wallpapers": ["wallpapers", 12],
};

export const STORE_PRODUCTS: StoreProduct[] = LISTINGS.map((l) => {
  const [unit, count] = UNITS[l.key];
  return {
    packId: `sb-${l.key}`, name: l.name, series: SERIES[l.key], unit, count,
    description: `${l.intro} ${l.includes.slice(0, 2).join(". ")}.`,
    pricePence: Math.round(l.price * 100), zip: { kind: l.file.kind, path: l.file.path }, cover: `etsy/${l.key}/01-cover.png`, listing: l,
  };
});

/** Products already in the shop that are not part of this range: the old dated quote packs. Archived, never deleted. */
export const isOldProduct = (metadata: Record<string, string> | undefined) => !!metadata?.packId && !metadata.packId.startsWith("sb-");

export const LICENCE_NOTE = "Personal use licence. You may print or use these files for yourself. Please do not resell, share or redistribute the files.";
