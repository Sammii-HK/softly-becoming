// Words for the Moon Phase Journal. Written by hand: no model text, UK English, no em dashes,
// reflection and journalling only (no claims about treating anything).
import type { MoonKind } from "./moon";

/** One gentle line per sign, worded as tradition, not fact about you. */
export const SIGN_THEMES: Record<string, string> = {
  Aries: "A moon for beginnings and small acts of courage.",
  Taurus: "A moon for steadiness, comfort and what feels solid.",
  Gemini: "A moon for curiosity, conversation and changing your mind.",
  Cancer: "A moon for home, tenderness and who you let in.",
  Leo: "A moon for warmth, play and being seen on your own terms.",
  Virgo: "A moon for tending the details and caring for your routines.",
  Libra: "A moon for balance, fairness and the relationships that hold you.",
  Scorpio: "A moon for honesty, depth and what you are ready to face.",
  Sagittarius: "A moon for perspective, freedom and the bigger picture.",
  Capricorn: "A moon for patience, structure and the long road.",
  Aquarius: "A moon for independence, fresh ideas and belonging your way.",
  Pisces: "A moon for rest, imagination and softening.",
};

export const NEW_MOON_PROMPTS: string[][] = [
  ["What do I want more of this month?", "What is one small thing I can begin?", "What would make this month feel gentle?"],
  ["Where am I starting again, and what does that ask of me?", "What am I allowed to want?", "What would I do if I trusted myself?"],
  ["What do I need to hear right now?", "Which habit would support me most?", "What am I ready to plant?"],
  ["What does rebuilding look like this month, in practice?", "Who or what steadies me?", "What is one promise I can keep to myself?"],
  ["What feels possible that did not feel possible last month?", "What is asking for my attention?", "How do I want to feel by the next full moon?"],
  ["What am I curious about?", "What would a kinder plan for this month look like?", "What do I want to protect?"],
];

export const FULL_MOON_PROMPTS: string[][] = [
  ["What has grown since the new moon?", "What am I ready to put down?", "What am I proud of, even if it is small?"],
  ["What did this month teach me?", "What can I forgive myself for?", "What do I want to carry forward?"],
  ["What has come to light that I had not noticed?", "Where did I hold back, and why?", "What deserves my thanks?"],
  ["What is finished, even if I did not finish it?", "Which expectation can I loosen?", "What would rest look like this week?"],
  ["What feels clearer now?", "What is still unresolved, and can it wait?", "Who do I want to thank or reach out to?"],
  ["What did I do well, quietly?", "What am I tired of carrying?", "What do I want the next few weeks to hold?"],
];

export const RITUALS: Record<MoonKind, string[]> = {
  new: [
    "Light a candle or open a window. Take three slow breaths.",
    "Write your intention in one sentence. Keep it kind and specific.",
    "Fold the page or keep it where you will see it.",
  ],
  full: [
    "Step outside if you can, or sit by a window for a few minutes.",
    "Write down what you are ready to release. Be honest and brief.",
    "Close the page. Do something small and comforting for yourself.",
  ],
};

export const HOW_TO_USE: string[] = [
  "This journal follows the real new moons and full moons of the year.",
  "New moons are for beginnings: an intention, a small start, a question.",
  "Full moons are for noticing: what has grown, and what you can set down.",
  "There is no right way to do it. Skip pages, repeat pages, write one line.",
  "Dates and times are in UK time. Signs are the tropical zodiac sign the Moon is in at the exact moment.",
  "This is a space for reflection and journalling. It is not medical or professional advice.",
];

export function promptsFor(kind: MoonKind, index: number): string[] {
  const bank = kind === "new" ? NEW_MOON_PROMPTS : FULL_MOON_PROMPTS;
  return bank[index % bank.length];
}
