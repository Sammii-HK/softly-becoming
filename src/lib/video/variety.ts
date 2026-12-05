import { THEMES, type Backdrop, type CardStyle, type Layout } from "./typed-card";

export const THEME_ORDER = ["blush", "lavender", "teal", "periwinkle", "mauve", "cream", "plum", "twilight"] as const;
// Sammii, 4 Dec 2026: "I like the plain cards, no icons". The other layouts, backdrops and icons stay in typed-card.ts but are not used.
export const LAYOUTS: Layout[] = ["left"];
export const BACKDROPS: Backdrop[] = ["plain"];
export const ICONS = ["Sparkles", "Moon", "Leaf", "Sunrise", "Heart", "Cloud", "Flower2", "Coffee", "Feather", "Star"];

export interface Look { theme: string; style: CardStyle }

/**
 * The look of the c-th card ever made. Plain cards: only the colour and the typing speed change, so neighbours always differ in colour
 * and no colour sits in the same place for 8 cards.
 */
export function lookAt(c: number): Look {
  return {
    theme: THEME_ORDER[(c + Math.floor(c / 4)) % THEME_ORDER.length],
    style: {
      layout: LAYOUTS[(2 * c + Math.floor(c / 4)) % LAYOUTS.length],
      backdrop: BACKDROPS[(c + Math.floor(c / 4)) % BACKDROPS.length],
      cps: 13 + ((c * 5) % 6),
    },
  };
}
export const knownTheme = (t: string) => t in THEMES;
