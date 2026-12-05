import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { buildJournalPages, type PageSpec } from "./pages";

const W = 595.28; // A4
const H = 841.89;
const M = 56;
const BG = rgb(0.985, 0.968, 0.94);
const INK = rgb(0.22, 0.18, 0.27);
const SOFT = rgb(0.46, 0.4, 0.52);
const ACCENT = rgb(0.58, 0.46, 0.7);
const RULE = rgb(0.82, 0.78, 0.86);

function wrap(text: string, font: PDFFont, size: number, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > max && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

function centred(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = INK) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (W - w) / 2, y, size, font, color });
}

function moonIcon(page: PDFPage, kind: "new" | "full", cx: number, cy: number, r: number) {
  page.drawCircle({
    x: cx, y: cy, size: r,
    color: kind === "new" ? INK : rgb(1, 0.99, 0.95),
    borderColor: INK, borderWidth: 1.2,
  });
}

function writingLines(page: PDFPage, fromY: number, toY: number, gap = 26) {
  for (let y = fromY; y > toY; y -= gap) {
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: RULE });
  }
}

export async function renderJournal(year: number): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Moon Phase Journal ${year}`);
  pdf.setAuthor("Softly Becoming");
  pdf.setSubject("Reflection and journalling pages for every new and full moon");
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifIt = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);

  const newPage = () => {
    const p = pdf.addPage([W, H]);
    p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: BG });
    return p;
  };

  const specs: PageSpec[] = buildJournalPages(year);
  for (const spec of specs) {
    const p = newPage();
    if (spec.type === "cover") {
      moonIcon(p, "full", W / 2, H - 260, 46);
      centred(p, spec.title, H / 2, serif, 34);
      centred(p, spec.subtitle, H / 2 - 30, serifIt, 14, SOFT);
      centred(p, "Softly Becoming", 90, sans, 10, ACCENT);
    } else if (spec.type === "howto") {
      p.drawText(spec.title, { x: M, y: H - 100, size: 26, font: serif, color: INK });
      let y = H - 150;
      for (const l of spec.lines) {
        for (const part of wrap(l, serif, 13, W - 2 * M)) {
          p.drawText(part, { x: M, y, size: 13, font: serif, color: INK });
          y -= 19;
        }
        y -= 10;
      }
    } else if (spec.type === "glance") {
      p.drawText(spec.title, { x: M, y: H - 100, size: 26, font: serif, color: INK });
      let y = H - 140;
      for (const r of spec.rows) {
        moonIcon(p, r.kind, M + 6, y + 4, 5);
        p.drawText(r.kind === "new" ? "New Moon" : "Full Moon", { x: M + 22, y, size: 11, font: sans, color: INK });
        p.drawText(r.sign, { x: M + 110, y, size: 11, font: sans, color: SOFT });
        p.drawText(r.when, { x: M + 210, y, size: 11, font: sans, color: INK });
        y -= 24;
      }
    } else if (spec.type === "moon") {
      moonIcon(p, spec.event.kind, W - M - 18, H - 88, 18);
      p.drawText(spec.heading, { x: M, y: H - 96, size: 26, font: serif, color: INK });
      p.drawText(spec.when, { x: M, y: H - 120, size: 11, font: sans, color: SOFT });
      let y = H - 148;
      for (const part of wrap(spec.theme, serifIt, 13, W - 2 * M)) {
        p.drawText(part, { x: M, y, size: 13, font: serifIt, color: ACCENT });
        y -= 18;
      }
      y -= 10;
      p.drawText("A small ritual", { x: M, y, size: 10, font: sans, color: SOFT });
      y -= 18;
      for (const r of spec.ritual) {
        for (const part of wrap(r, serif, 12, W - 2 * M - 14)) {
          p.drawText(part, { x: M + 14, y, size: 12, font: serif, color: INK });
          y -= 16;
        }
        p.drawCircle({ x: M + 4, y: y + 19, size: 1.8, color: ACCENT });
      }
      y -= 14;
      for (const q of spec.prompts) {
        for (const part of wrap(q, serifIt, 13, W - 2 * M)) {
          p.drawText(part, { x: M, y, size: 13, font: serifIt, color: INK });
          y -= 18;
        }
        writingLines(p, y - 8, y - 8 - 26 * 4 + 1);
        y -= 26 * 4 + 14;
      }
    } else if (spec.type === "review") {
      p.drawText(spec.title, { x: M, y: H - 100, size: 26, font: serif, color: INK });
      let y = H - 150;
      for (const q of spec.prompts) {
        p.drawText(q, { x: M, y, size: 13, font: serifIt, color: INK });
        writingLines(p, y - 14, y - 14 - 26 * 4 + 1);
        y -= 26 * 4 + 34;
      }
    } else {
      p.drawText(spec.title, { x: M, y: H - 100, size: 26, font: serif, color: INK });
      writingLines(p, H - 140, 70);
    }
    if (spec.type !== "cover") {
      centred(p, "Softly Becoming", 36, sans, 8, ACCENT);
    }
  }
  return pdf.save();
}
