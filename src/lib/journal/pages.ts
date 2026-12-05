import { moonEventsForYear, type MoonEvent } from "./moon";
import { HOW_TO_USE, RITUALS, SIGN_THEMES, promptsFor } from "./content";

export type PageSpec =
  | { type: "cover"; title: string; subtitle: string }
  | { type: "howto"; title: string; lines: string[] }
  | { type: "glance"; title: string; rows: { when: string; kind: "new" | "full"; sign: string }[] }
  | { type: "moon"; event: MoonEvent; heading: string; when: string; sign: string; theme: string; ritual: string[]; prompts: string[] }
  | { type: "review"; title: string; prompts: string[] }
  | { type: "lined"; title: string };

const dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const shortFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false });

export const formatWhen = (d: Date) => `${dateFmt.format(d)}, ${timeFmt.format(d)} UK time`;
export const formatShort = (d: Date) => `${shortFmt.format(d)}, ${timeFmt.format(d)}`;

export function buildJournalPages(year: number): PageSpec[] {
  const events = moonEventsForYear(year);
  const pages: PageSpec[] = [
    { type: "cover", title: `Moon Phase Journal ${year}`, subtitle: "Reflection pages for every new and full moon" },
    { type: "howto", title: "How to use this journal", lines: HOW_TO_USE },
    {
      type: "glance",
      title: `${year} at a glance`,
      rows: events.map((e) => ({ when: formatShort(e.at), kind: e.kind, sign: e.sign })),
    },
  ];
  let newIdx = 0;
  let fullIdx = 0;
  for (const e of events) {
    const idx = e.kind === "new" ? newIdx++ : fullIdx++;
    pages.push({
      type: "moon",
      event: e,
      heading: e.kind === "new" ? `New Moon in ${e.sign}` : `Full Moon in ${e.sign}`,
      when: formatWhen(e.at),
      sign: e.sign,
      theme: SIGN_THEMES[e.sign],
      ritual: RITUALS[e.kind],
      prompts: promptsFor(e.kind, idx),
    });
  }
  pages.push(
    {
      type: "review",
      title: `Looking back on ${year}`,
      prompts: [
        "What am I proud of this year?",
        "What did I let go of?",
        "What surprised me?",
        "What do I want to bring into the next year?",
      ],
    },
    { type: "lined", title: "Notes" },
    { type: "lined", title: "Notes" },
  );
  return pages;
}
