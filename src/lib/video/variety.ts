import { THEMES, type Backdrop, type CardStyle, type Layout } from "./typed-card";

export const THEME_ORDER = ["blush", "lavender", "teal", "periwinkle", "mauve", "cream", "plum", "twilight"] as const;
export const LAYOUTS: Layout[] = ["left", "center", "icon", "top"];
export const BACKDROPS: Backdrop[] = ["plain", "orbs", "stars"];
export const ICONS = ["Sparkles", "Moon", "Leaf", "Sunrise", "Heart", "Cloud", "Flower2", "Coffee", "Feather", "Star"];

export interface Look { theme: string; style: CardStyle }

/**
 * The look of the c-th card ever made. Chosen by searching for steps where neighbours always differ in colour, layout and
 * backdrop and the same combination does not come back for 96 cards (about three months of daily posts).
 */
export function lookAt(c: number): Look {
  return {
    theme: THEME_ORDER[(c + Math.floor(c / 4)) % THEME_ORDER.length],
    style: {
      layout: LAYOUTS[(2 * c + Math.floor(c / 4)) % LAYOUTS.length],
      backdrop: BACKDROPS[(c + Math.floor(c / 4)) % BACKDROPS.length],
      icon: ICONS[(c * 7 + Math.floor(c / 5)) % ICONS.length],
      cps: 13 + ((c * 5) % 6),
    },
  };
}
export const knownTheme = (t: string) => t in THEMES;
