// A hyperlinked digital journal for GoodNotes, Notability and other PDF apps: tap the tabs at the top to move between sections.
// Pages are drawn at tablet proportions (3:4). The daily, prompt and tracker pages are the printable pages, embedded.
import { PDFDocument, PDFName, type PDFPage, type PDFEmbeddedPage } from "pdf-lib";
import type { Item } from "../content/schema";
import { renderDailyPad } from "./daily";
import { drawIcon } from "./icons";
import { centreText, newKit, palette, type Kit } from "./kit";
import { renderPromptPack } from "./promptpack";
import { renderTracker } from "./tracker";

export const TAB_W = 810;
export const TAB_H = 1080;
const BAR = 64;

export const SECTIONS = [
  { key: "home", label: "Home", icon: "House", blurb: "Start here" },
  { key: "daily", label: "Daily", icon: "Sunrise", blurb: "31 morning, evening and gratitude pages" },
  { key: "prompts", label: "Prompts", icon: "NotebookPen", blurb: "36 journalling prompts: rebuilding, self trust, letting go" },
  { key: "track", label: "Track", icon: "ListChecks", blurb: "A 30 day mood, energy and small wins tracker" },
  { key: "gratitude", label: "Gratitude", icon: "Heart", blurb: "Pages for the good things, however small" },
  { key: "notes", label: "Notes", icon: "Pencil", blurb: "Lined and dotted pages for anything else" },
] as const;
type Key = (typeof SECTIONS)[number]["key"];

function link(pdf: PDFDocument, page: PDFPage, rect: [number, number, number, number], target: PDFPage) {
  const annot = pdf.context.obj({ Type: "Annot", Subtype: "Link", Rect: rect, Border: [0, 0, 0], Dest: [target.ref, PDFName.of("XYZ"), null, null, null] });
  page.node.addAnnot(pdf.context.register(annot));
}

function tabBar(kit: Kit, page: PDFPage, active: Key, firstPages: Record<Key, PDFPage>) {
  const pal = palette("lavender");
  const n = SECTIONS.length;
  const w = (TAB_W - 40) / n;
  SECTIONS.forEach((s, i) => {
    const x = 20 + i * w;
    if (s.key === active) page.drawRectangle({ x: x + 4, y: TAB_H - BAR + 6, width: w - 8, height: BAR - 14, color: pal.bg2, borderColor: pal.accent, borderWidth: 0.8 });
    drawIcon(page, s.icon, x + 22, TAB_H - BAR / 2 + 2, 18, pal.accent, 1.5);
    page.drawText(s.label, { x: x + 38, y: TAB_H - BAR / 2 - 2, size: 11, font: kit.sans, color: pal.ink });
    link(kit.pdf, page, [x + 4, TAB_H - BAR + 6, x + w - 4, TAB_H - 8], firstPages[s.key]);
  });
}

async function embed(kit: Kit, src: Uint8Array, indices: number[]): Promise<PDFEmbeddedPage[]> {
  const doc = await PDFDocument.load(src);
  return kit.pdf.embedPdf(doc, indices);
}

export async function renderGoodNotesJournal(questions: Item[], prompts: { rebuilding: Item[]; self_trust: Item[]; letting_go: Item[] }): Promise<Uint8Array> {
  const kit = await newKit("Gentle Digital Journal", "Hyperlinked digital journal for GoodNotes and other PDF apps");
  const base = palette("cream");
  const pal = palette("lavender");
  const intro = ["Tap the tabs"];

  // Printable pages to embed.
  const daily = await embed(kit, await renderDailyPad(questions, 31), Array.from({ length: 31 }, (_, i) => i + 1));
  const promptEmbeds: PDFEmbeddedPage[] = [];
  for (const [k, theme] of [["rebuilding", "lavender"], ["self_trust", "teal"], ["letting_go", "blush"]] as const) {
    const bytes = await renderPromptPack(prompts[k].slice(0, 12), { title: k, subtitle: k, theme, intro });
    promptEmbeds.push(...(await embed(kit, bytes, Array.from({ length: 12 }, (_, i) => i + 2))));
  }
  const tracker = (await embed(kit, await renderTracker(), [0]))[0];

  const counts: Record<Key, number> = { home: 1, daily: daily.length, prompts: promptEmbeds.length, track: 1, gratitude: 4, notes: 10 };
  // Create every page first so links can point at any of them.
  const cover = kit.pdf.addPage([TAB_W, TAB_H]);
  const pages: Record<Key, PDFPage[]> = { home: [], daily: [], prompts: [], track: [], gratitude: [], notes: [] };
  for (const s of SECTIONS) for (let i = 0; i < counts[s.key]; i++) pages[s.key].push(kit.pdf.addPage([TAB_W, TAB_H]));
  const first = Object.fromEntries(SECTIONS.map((s) => [s.key, pages[s.key][0]])) as Record<Key, PDFPage>;

  const fill = (p: PDFPage, c = base.bg) => p.drawRectangle({ x: 0, y: 0, width: TAB_W, height: TAB_H, color: c });

  // Cover
  fill(cover, pal.bg);
  drawIcon(cover, "Moon", TAB_W / 2, TAB_H - 300, 90, pal.accent, 1.3);
  centreText(cover, "Gentle Digital Journal", TAB_H / 2 + 20, kit.serif, 52, pal.ink);
  centreText(cover, "Reflection pages for anyone in the middle of becoming", TAB_H / 2 - 22, kit.serifIt, 20, pal.accent);
  centreText(cover, "Tap the tabs at the top of any page to move around.", TAB_H / 2 - 70, kit.sans, 14, pal.ink);
  centreText(cover, "Softly Becoming", 110, kit.sans, 13, pal.accent);
  link(kit.pdf, cover, [0, 0, TAB_W, TAB_H], first.home);

  // Home: one big tappable card per section.
  const home = pages.home[0];
  fill(home);
  home.drawText("Home", { x: 60, y: TAB_H - 150, size: 44, font: kit.serif, color: base.ink });
  const cards = SECTIONS.filter((s) => s.key !== "home");
  cards.forEach((s, i) => {
    const y = TAB_H - 260 - i * 150;
    home.drawRectangle({ x: 60, y: y - 100, width: TAB_W - 120, height: 120, color: pal.bg, borderColor: pal.accent, borderWidth: 0.8 });
    drawIcon(home, s.icon, 110, y - 40, 40, pal.accent, 1.4);
    home.drawText(s.label, { x: 160, y: y - 30, size: 26, font: kit.serif, color: base.ink });
    home.drawText(s.blurb, { x: 160, y: y - 58, size: 13, font: kit.sans, color: pal.accent });
    link(kit.pdf, home, [60, y - 100, TAB_W - 60, y + 20], first[s.key]);
  });

  // Embedded printable pages, scaled to sit under the tab bar.
  const place = (p: PDFPage, e: PDFEmbeddedPage) => {
    const s = Math.min(TAB_W / e.width, (TAB_H - BAR) / e.height);
    p.drawPage(e, { x: (TAB_W - e.width * s) / 2, y: 0, width: e.width * s, height: e.height * s });
  };
  daily.forEach((e, i) => { fill(pages.daily[i]); place(pages.daily[i], e); });
  promptEmbeds.forEach((e, i) => { fill(pages.prompts[i]); place(pages.prompts[i], e); });
  fill(pages.track[0]); place(pages.track[0], tracker);

  // Gratitude and notes pages drawn directly.
  pages.gratitude.forEach((p, i) => {
    fill(p);
    p.drawText(`Gratitude ${i + 1}`, { x: 60, y: TAB_H - 140, size: 36, font: kit.serif, color: base.ink });
    drawIcon(p, "Heart", TAB_W - 90, TAB_H - 128, 34, pal.accent, 1.4);
    for (let k = 0; k < 12; k++) {
      const y = TAB_H - 210 - k * 66;
      p.drawCircle({ x: 70, y: y + 4, size: 3, color: pal.accent });
      p.drawLine({ start: { x: 90, y }, end: { x: TAB_W - 60, y }, thickness: 0.6, color: pal.accent, opacity: 0.6 });
    }
  });
  pages.notes.forEach((p, i) => {
    fill(p);
    p.drawText(i < 6 ? "Notes" : "Dot grid", { x: 60, y: TAB_H - 140, size: 36, font: kit.serif, color: base.ink });
    if (i < 6) for (let y = TAB_H - 200; y > 70; y -= 40) p.drawLine({ start: { x: 60, y }, end: { x: TAB_W - 60, y }, thickness: 0.5, color: pal.accent, opacity: 0.55 });
    else for (let y = TAB_H - 190; y > 70; y -= 36) for (let x = 60; x <= TAB_W - 60; x += 36) p.drawCircle({ x, y, size: 1.1, color: pal.accent, opacity: 0.8 });
  });

  // Tab bars last, on top. The tab bar is on every page except the cover.
  for (const s of SECTIONS) for (const p of pages[s.key]) tabBar(kit, p, s.key, first);
  return kit.pdf.save();
}
