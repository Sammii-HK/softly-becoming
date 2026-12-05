// The Etsy listings for the first range. Prices are PROPOSALS (hers to set); every text is checked by tests/etsy.test.ts.
export interface Listing {
  key: string;
  name: string;
  title: string; // 140 characters or fewer
  price: number; // proposed, GBP
  theme: string; // colour family for the listing images
  file: { kind: "pdf" | "zip"; path: string; zipOf?: string }; // under out/
  previews: { kind: "pdf"; pages: number[] } | { kind: "png"; files: string[] };
  intro: string;
  includes: string[];
  details: string[];
  howTo: string[];
  tags: string[]; // exactly 13, 20 characters or fewer
  needsCheck?: string; // something she must verify before listing
}

const NOTE_DIGITAL =
  "This is a digital download. Nothing physical is posted. Because it is a digital item it cannot be returned, but if your file does not open or something is wrong, message me and I will put it right.";
export const AI_LINE = "Made by me. Software tools, including AI, helped with drafting and layout.";
const NOT_ADVICE = "These pages are for reflection and journalling. They are not medical or professional advice.";

export const LISTINGS: Listing[] = [
  {
    key: "moon-journal-2027", name: "Moon Phase Journal 2027", price: 6.99, theme: "lavender",
    title: "Moon Phase Journal 2027 Printable PDF, New Moon and Full Moon Journal, Lunar Reflection Pages, A4 Digital Download",
    file: { kind: "pdf", path: "moon-phase-journal-2027.pdf" },
    previews: { kind: "pdf", pages: [3, 0, 2, 4] },
    intro: "A printable journal that follows the real New Moons and Full Moons of 2027, with a reflection page for each one.",
    includes: ["31 page A4 PDF", "A page for every one of the 25 New Moons and Full Moons in 2027", "A year at a glance list", "A small ritual and three prompts on every moon page", "Year review page and blank notes pages"],
    details: ["Each moon page shows the exact date and time in UK time and the sign the Moon is in at that moment (tropical zodiac).", "New moon pages are for beginnings: an intention and a small start. Full moon pages are for noticing what has grown and what you can set down.", "Dates are calculated from an astronomical ephemeris, not estimated."],
    howTo: ["Download the PDF from your Etsy purchases page.", "Print the pages you want at 100%, or open the PDF on a tablet.", "Write at each new moon and full moon, as much or as little as you like."],
    tags: ["moon phase journal", "2027 moon journal", "new moon journal", "full moon journal", "lunar journal", "moon planner 2027", "printable journal", "moon calendar 2027", "reflection pages", "moon ritual", "journal printable", "lunar calendar 2027", "moon cycle journal"],
  },
  {
    key: "affirmation-deck", name: "Gentle Affirmation Deck", price: 4.99, theme: "blush",
    title: "Printable Affirmation Cards, 32 Gentle Affirmations, Calm Self Care Card Deck, Cut Out Cards, A4 PDF Digital Download",
    file: { kind: "pdf", path: "range/gentle-affirmation-deck.pdf" },
    previews: { kind: "pdf", pages: [2, 3, 0, 6] },
    intro: "32 short, gentle affirmations to print, cut out and keep somewhere you will see them.",
    includes: ["32 affirmation cards in soft pastel colours", "4 printable A4 card sheets, 8 cards to a sheet, with dotted cut guides", "A matching back sheet for double sided printing", "A cover and a how to use page"],
    details: ["Each card is 90 by 65 millimetres.", "Print at 100% (actual size). Thicker paper works best if your printer allows it.", "The affirmations are written in the first person and kept short, for example: I can begin again without announcing it."],
    howTo: ["Download the PDF from your Etsy purchases page.", "Print the card sheets at actual size and cut along the dotted lines.", "Draw one card each morning, or keep a favourite where you will see it."],
    tags: ["affirmation cards", "affirmations", "self care cards", "affirmation deck", "positive thinking", "gentle affirmations", "printable cards", "daily affirmations", "calming cards", "mindfulness cards", "cut out cards", "self love cards", "card printable"],
  },
  ...([
    ["rebuilding-prompts", "Rebuilding Prompt Pack", "Rebuilding Journal Prompts Printable, 24 Journalling Prompts for Starting Again, Reflection Pages, A4 PDF Download", "range/rebuilding-prompt-pack.pdf", "lavender", "24 journalling prompts for the quiet work of starting again.", ["rebuilding prompts", "starting over", "journal prompts", "journalling prompts", "new beginnings", "reflection prompts", "printable journal", "writing prompts", "self reflection", "journal pages", "fresh start", "prompt pack", "starting again"]],
    ["self-trust-prompts", "Self Trust Prompt Pack", "Self Trust Journal Prompts Printable, 24 Journalling Prompts for Knowing Your Own Mind, Reflection Pages, A4 PDF Download", "range/self-trust-prompt-pack.pdf", "teal", "24 journalling prompts for noticing what you already know about yourself.", ["self trust prompts", "journal prompts", "journalling prompts", "self reflection", "self trust", "reflection prompts", "printable journal", "writing prompts", "self discovery", "journal pages", "inner voice", "prompt pack", "personal growth"]],
    ["letting-go-prompts", "Letting Go Prompt Pack", "Letting Go Journal Prompts Printable, 24 Journalling Prompts for Setting Things Down, Reflection Pages, A4 PDF Download", "range/letting-go-prompt-pack.pdf", "blush", "24 journalling prompts for setting down what you have been carrying.", ["letting go prompts", "journal prompts", "journalling prompts", "release journal", "reflection prompts", "printable journal", "writing prompts", "self reflection", "journal pages", "emotional release", "prompt pack", "let go journal", "gentle journal"]],
  ] as const).map(([key, name, title, path, theme, intro, tags]): Listing => ({
    key, name, price: 3.99, theme, title, file: { kind: "pdf", path }, previews: { kind: "pdf", pages: [0, 2, 3, 4] }, intro,
    includes: ["26 page A4 PDF: cover, how to use, and 24 prompts", "One prompt per page with generous writing lines", "Works printed or filled in on a tablet"],
    details: ["Each prompt is short and open: a single instruction to write from, with no right answer.", "Use one a day, one a week, or whichever one you are drawn to.", "You do not have to share or keep what you write."],
    howTo: ["Download the PDF from your Etsy purchases page.", "Print the pages you want, or open the file in a notes app on your tablet.", "Pick a prompt and write for as long as it helps."],
    tags: [...tags],
  })),
  {
    key: "tracker-30-day", name: "30 Day Small Wins Tracker", price: 2.99, theme: "blush",
    title: "Printable 30 Day Mood Tracker, Small Wins Tracker, Energy Tracker, Self Care Tracker, A4 PDF Digital Download",
    file: { kind: "pdf", path: "range/30-day-small-wins-tracker.pdf" },
    previews: { kind: "pdf", pages: [0] },
    intro: "One page to track your mood, your energy and one small win a day for 30 days.",
    includes: ["1 page A4 PDF", "30 rows: mood circles, energy circles and a line for one small win", "Print as many copies as you like for your own use"],
    details: ["Colour in a circle from 1 (low) to 5 (high) for mood and for energy.", "The small win can be tiny: getting dressed, a glass of water, a message answered.", "Look back after 30 days to see what your good days had in common."],
    howTo: ["Download the PDF from your Etsy purchases page.", "Print it, or import it into a notes app and write on it.", "Fill in one row a day."],
    tags: ["mood tracker", "habit tracker", "30 day tracker", "small wins", "energy tracker", "printable tracker", "self care tracker", "wellbeing tracker", "journal insert", "daily tracker", "mental health log", "gratitude tracker", "printable planner"],
  },
  {
    key: "daily-reflection-pad", name: "Gentle Daily Reflection Pad", price: 4.49, theme: "lavender",
    title: "Printable Daily Reflection Pad, 31 Undated Pages, Morning Evening Gratitude Journal, A5 PDF Digital Download",
    file: { kind: "pdf", path: "range/gentle-daily-reflection-pad.pdf" },
    previews: { kind: "pdf", pages: [0, 1, 2, 3] },
    intro: "A calm one page daily reflection with a morning, an evening and a gratitude section.",
    includes: ["32 page A5 PDF: a cover and 31 undated daily pages", "Morning: wake gently, three things I noticed, my intention", "Evening: how did today feel, one moment I appreciated", "Gratitude: three lines", "A different reflective question at the top of each page"],
    details: ["Undated, so you can start any day and skip days without wasting pages.", "A5 size: print two to a sheet of A4, or print one per page.", "Soft pastel colours with simple line icons."],
    howTo: ["Download the PDF from your Etsy purchases page.", "Print the pages you need, or open the file on a tablet.", "Fill in the page each day. Skipping a day is fine."],
    tags: ["daily reflection", "gratitude journal", "daily journal", "printable journal", "morning pages", "evening reflection", "undated journal", "reflection pages", "journal printable", "self care journal", "daily planner", "gratitude printable", "a5 journal"],
  },
  {
    key: "goodnotes-journal", name: "Gentle Digital Journal", price: 8.99, theme: "periwinkle",
    title: "GoodNotes Digital Journal, Hyperlinked Reflection Journal for iPad, Undated Daily Pages, Prompts and Tracker, Tabs",
    file: { kind: "pdf", path: "range/gentle-digital-journal-goodnotes.pdf" },
    previews: { kind: "pdf", pages: [0, 1, 3, 39] },
    needsCheck: "Open the PDF in GoodNotes on an iPad and tap every tab before listing: the links are tested in the file, not yet in the app.",
    intro: "A hyperlinked digital journal made for tablets: tap the tabs at the top of any page to jump between sections.",
    includes: ["84 page hyperlinked PDF in a tablet shaped (3:4) page", "Home page and tabs: Daily, Prompts, Track, Gratitude, Notes", "31 undated daily reflection pages", "36 journalling prompts (rebuilding, self trust, letting go)", "A 30 day mood, energy and small wins tracker", "4 gratitude pages and 10 notes pages (lined and dotted)"],
    details: ["Made as a PDF with internal links. It is designed for GoodNotes and works in other PDF apps that support links and handwriting.", "No account or subscription needed beyond the app you already use.", "Import once, then duplicate the pages you want."],
    howTo: ["Download the PDF from your Etsy purchases page.", "Open it in GoodNotes (or your PDF notes app) and import it as a new notebook.", "Tap the tabs to move around, and write with your Apple Pencil or stylus."],
    tags: ["goodnotes journal", "digital journal", "ipad journal", "hyperlinked journal", "digital planner", "goodnotes template", "reflection journal", "undated journal", "digital notebook", "notability journal", "gratitude journal", "journal prompts", "tablet journal"],
  },
  {
    key: "goodnotes-stickers", name: "Digital Word Stickers", price: 3.99, theme: "mauve",
    title: "GoodNotes Stickers, 24 Digital Word Stickers PNG, Transparent Affirmation Stickers for Digital Journal and Planner",
    file: { kind: "zip", path: "gentle-word-stickers.zip", zipOf: "range/stickers" },
    previews: { kind: "png", files: ["range/stickers/01-blush.png", "range/stickers/02-lavender.png", "range/stickers/03-teal.png", "range/stickers/04-periwinkle.png", "range/stickers/05-mauve.png", "range/stickers/06-cream.png"] },
    needsCheck: "Drag a sticker from the ZIP into a GoodNotes page and confirm the background stays transparent.",
    intro: "24 soft word stickers in gentle colours, each with one short affirmation or quote.",
    includes: ["24 individual PNG stickers (900 by 360 pixels)", "Transparent backgrounds", "Six calm colours: blush, lavender, teal, periwinkle, mauve and cream", "Delivered as one ZIP file"],
    details: ["Add them to digital journals and planners in GoodNotes, Notability and similar apps by importing the image or adding it to your sticker collection.", "For personal use. Not for resale or for sharing the files.", "PNG files with transparency."],
    howTo: ["Download the ZIP from your Etsy purchases page and unzip it.", "Import the PNG files into your notes app.", "Drag a sticker onto a page and resize it."],
    tags: ["goodnotes stickers", "digital stickers", "word stickers", "affirmation stickers", "planner stickers", "png stickers", "ipad stickers", "journal stickers", "digital planner", "transparent stickers", "quote stickers", "notability stickers", "sticker pack"],
  },
  {
    key: "phone-wallpapers", name: "Calm Phone Wallpapers", price: 2.49, theme: "teal",
    title: "Phone Wallpapers, 12 Calm Quote Lock Screen Backgrounds, Soft Pastel iPhone and Android Wallpaper Pack, Digital Download",
    file: { kind: "zip", path: "calm-phone-wallpapers.zip", zipOf: "range/wallpapers" },
    previews: { kind: "png", files: ["range/wallpapers/01-blush.png", "range/wallpapers/03-teal.png", "range/wallpapers/06-plum.png", "range/wallpapers/08-twilight.png"] },
    intro: "12 calm wallpapers with one short line each, in soft pastel and deeper twilight colours.",
    includes: ["12 PNG wallpapers (1290 by 2796 pixels)", "Eight colours, from blush and lavender to plum and twilight", "The words sit in the lower middle, clear of the lock screen clock", "Delivered as one ZIP file"],
    details: ["Sized for recent iPhones. Most Android phones can use them too, though the edges may crop to fit.", "For personal use on your own devices.", "Each wallpaper has a different line, for example: Some days, getting dressed is the whole victory."],
    howTo: ["Download the ZIP from your Etsy purchases page and unzip it.", "Save the images to your phone.", "Choose one as your lock screen or home screen."],
    tags: ["phone wallpaper", "lock screen", "iphone wallpaper", "android wallpaper", "quote wallpaper", "aesthetic wallpaper", "pastel wallpaper", "calm wallpaper", "wallpaper pack", "phone background", "quote background", "digital wallpaper", "soft aesthetic"],
  },
];

export const BUNDLE = {
  key: "gentle-journalling-bundle", name: "Gentle Journalling Bundle", price: 14.99,
  title: "Journalling Bundle Printable, Moon Journal 2027, Affirmation Cards, Prompt Packs, Daily Reflection Pad and Tracker, PDF Download",
  contains: ["moon-journal-2027", "affirmation-deck", "rebuilding-prompts", "self-trust-prompts", "letting-go-prompts", "tracker-30-day", "daily-reflection-pad"],
};

export const NOTES = { NOTE_DIGITAL, NOT_ADVICE };

export function description(l: Listing): string {
  return [
    l.intro,
    "",
    "WHAT YOU GET",
    NOTE_DIGITAL.split(". ")[0] + ".",
    ...l.includes.map((x, i) => `${i + 1}. ${x}`),
    "",
    "DETAILS",
    ...l.details,
    "",
    "HOW IT WORKS",
    ...l.howTo.map((x, i) => `${i + 1}. ${x}`),
    "",
    "PLEASE NOTE",
    NOT_ADVICE,
    NOTE_DIGITAL.split(". ").slice(1).join(". "),
    "",
    AI_LINE,
  ].join("\n");
}

const US_WORDS = /\b(color|colors|favorite|center|journaling|organize|gray)\b/i;
export function checkListing(l: Listing): string[] {
  const out: string[] = [];
  const all = [l.title, l.intro, ...l.includes, ...l.details, ...l.howTo, ...l.tags].join(" ");
  if (l.title.length > 140) out.push(`title is ${l.title.length} characters`);
  if (l.tags.length !== 13) out.push(`${l.tags.length} tags, need 13`);
  for (const t of l.tags) if (t.length > 20) out.push(`tag over 20 characters: ${t}`);
  if (new Set(l.tags.map((t) => t.toLowerCase())).size !== l.tags.length) out.push("duplicate tags");
  if (/[–—]/.test(all)) out.push("dash found");
  if (US_WORDS.test(all)) out.push("US spelling");
  if (/\b(cure|treat|treatment|diagnos\w*|therapy|clinical)\b/i.test(all)) out.push("treatment claim");
  if (/\b(women|girls|ladies)\b/i.test(all)) out.push("audience limited to one gender");
  return out;
}

/** What she keeps from one sale, estimated from third party fee guides (Etsy's own fee page was not read): £0.16 listing, 6.5% transaction, 4% + 20p processing, about 0.4% regulatory fee. */
export function netEstimate(price: number): number {
  return +(price - 0.16 - price * 0.065 - (price * 0.04 + 0.2) - price * 0.004).toFixed(2);
}
