import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { THEMES } from "../video/typed-card";

export const A4 = { w: 595.28, h: 841.89 };
export const mm = (n: number) => (n * 72) / 25.4;

export const hex = (h: string): RGB => {
  const n = parseInt(h.replace("#", ""), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

/** Standard PDF fonts only cover Latin-1: map curly punctuation to plain, drop anything else. */
export const clean = (s: string) =>
  s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, ",").replace(/[^\x20-\x7e£é]/g, "");

export function wrap(text: string, font: PDFFont, size: number, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of clean(text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) > max && line) { out.push(line); line = w; } else line = next;
  }
  if (line) out.push(line);
  return out;
}

export interface Kit { pdf: PDFDocument; serif: PDFFont; serifIt: PDFFont; sans: PDFFont }
export async function newKit(title: string, subject: string): Promise<Kit> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title); pdf.setAuthor("Softly Becoming"); pdf.setSubject(subject);
  return { pdf, serif: await pdf.embedFont(StandardFonts.TimesRoman), serifIt: await pdf.embedFont(StandardFonts.TimesRomanItalic), sans: await pdf.embedFont(StandardFonts.Helvetica) };
}

export const centreText = (p: PDFPage, t: string, y: number, f: PDFFont, size: number, color: RGB, cx?: number) =>
  p.drawText(t, { x: (cx ?? p.getWidth() / 2) - f.widthOfTextAtSize(t, size) / 2, y, size, font: f, color });

/** Soft light palettes for printable cards and pages. */
export const SOFT = ["blush", "lavender", "teal", "periwinkle", "mauve", "cream"] as const;
export const palette = (name: string) => { const t = THEMES[name] ?? THEMES.cream; return { bg: hex(t.bg), bg2: hex(t.bg2), ink: hex(t.ink), accent: hex(t.accent) }; };

export function pageBase(kit: Kit, themeName = "cream"): PDFPage {
  const p = kit.pdf.addPage([A4.w, A4.h]);
  p.drawRectangle({ x: 0, y: 0, width: A4.w, height: A4.h, color: palette(themeName).bg });
  return p;
}

export function moon(p: PDFPage, cx: number, cy: number, r: number, color: RGB) {
  p.drawCircle({ x: cx, y: cy, size: r, borderColor: color, borderWidth: 1.2, color: rgb(1, 1, 1), opacity: 0.6 });
  p.drawCircle({ x: cx + r * 0.38, y: cy + r * 0.1, size: r * 0.82, color: palette("cream").bg, opacity: 1 });
}
