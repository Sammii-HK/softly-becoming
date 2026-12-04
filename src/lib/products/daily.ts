import { type PDFPage } from "pdf-lib";
import { type Item, text } from "../content/schema";
import { centreText, mm, newKit, palette, wrap, type Kit } from "./kit";
import { degrees, rgb } from "pdf-lib";

const W = mm(148); // A5 portrait
const H = mm(210);
const M = 40;

function sun(p: PDFPage, cx: number, cy: number, color: ReturnType<typeof palette>["accent"]) {
  p.drawSvgPath("M -11 0 A 11 11 0 0 1 11 0", { x: cx, y: cy, borderColor: color, borderWidth: 1.1 });
  p.drawLine({ start: { x: cx - 16, y: cy }, end: { x: cx + 16, y: cy }, thickness: 1.1, color });
  for (const [dx, dy] of [[0, 17], [-12, 12], [12, 12], [-17, 5], [17, 5]]) {
    p.drawLine({ start: { x: cx + dx * 0.75, y: cy + dy * 0.75 + 4 }, end: { x: cx + dx, y: cy + dy + 2 }, thickness: 1, color });
  }
}
function crescent(p: PDFPage, cx: number, cy: number, color: ReturnType<typeof palette>["accent"], bg: ReturnType<typeof palette>["bg"]) {
  p.drawCircle({ x: cx, y: cy, size: 9, color });
  p.drawCircle({ x: cx + 5, y: cy + 2.5, size: 8, color: bg });
}
function leaf(p: PDFPage, cx: number, cy: number, color: ReturnType<typeof palette>["accent"]) {
  p.drawEllipse({ x: cx + 1, y: cy + 1, xScale: 5, yScale: 11, rotate: degrees(-40), borderColor: color, borderWidth: 1.1, opacity: 0 });
  p.drawLine({ start: { x: cx - 8, y: cy - 9 }, end: { x: cx + 6, y: cy + 8 }, thickness: 0.9, color });
}

function section(kit: Kit, p: PDFPage, title: string, y: number, icon: (x: number, y: number) => void, ink: ReturnType<typeof palette>["ink"], rule: ReturnType<typeof palette>["accent"]) {
  icon(M + 12, y + 4);
  p.drawText(title, { x: M + 38, y, size: 17, font: kit.serif, color: ink });
  p.drawLine({ start: { x: M, y: y - 12 }, end: { x: W - M, y: y - 12 }, thickness: 0.4, color: rule, opacity: 0.6 });
}

function field(kit: Kit, p: PDFPage, label: string, y: number, ink: ReturnType<typeof palette>["ink"], rule: ReturnType<typeof palette>["accent"], box = false) {
  const x = M + 6;
  if (box) p.drawRectangle({ x, y: y - 2, width: 9, height: 9, borderColor: rule, borderWidth: 0.8, opacity: 0 });
  const lx = x + (box ? 16 : 0);
  p.drawText(label, { x: lx, y, size: 10.5, font: kit.sans, color: ink });
  const after = lx + kit.sans.widthOfTextAtSize(label, 10.5) + 6;
  p.drawLine({ start: { x: after, y: y - 2 }, end: { x: W - M, y: y - 2 }, thickness: 0.4, color: rule });
}

/** Undated daily reflection pad on A5: a cover and one page per day (morning, evening, gratitude, one question). */
export async function renderDailyPad(questions: Item[], days = 31, title = "Gentle Daily Reflection Pad"): Promise<Uint8Array> {
  const kit = await newKit(title, "Printable undated daily reflection pages");
  const pal = palette("lavender");
  const base = palette("cream");

  let p = kit.pdf.addPage([W, H]);
  p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: pal.bg });
  crescent(p, W / 2, H - 150, pal.accent, pal.bg);
  centreText(p, "Softly Becoming", H / 2 + 10, kit.serif, 28, pal.ink);
  centreText(p, "Gentle daily reflection", H / 2 - 14, kit.serifIt, 13, pal.accent);
  centreText(p, `${days} undated pages`, H / 2 - 34, kit.sans, 9, pal.accent);

  for (let d = 0; d < days; d++) {
    p = kit.pdf.addPage([W, H]);
    p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: base.bg });
    centreText(p, "Softly Becoming", H - 60, kit.serif, 24, base.ink);
    centreText(p, "Date  ____________________   Gentle daily reflection", H - 82, kit.sans, 8.5, pal.accent);

    const q = questions[d % questions.length];
    const ql = wrap(text(q), kit.serifIt, 11.5, W - 2 * M - 20);
    let qy = H - 118;
    p.drawText("Today's question", { x: M + 6, y: qy + 14, size: 7.5, font: kit.sans, color: pal.accent });
    for (const l of ql) { p.drawText(l, { x: M + 6, y: qy, size: 11.5, font: kit.serifIt, color: base.ink }); qy -= 15; }

    let y = qy - 26;
    section(kit, p, "morning", y, (x, yy) => sun(p, x, yy, pal.accent), base.ink, pal.accent);
    field(kit, p, "Wake gently, drink water", y - 38, base.ink, pal.accent, true);
    field(kit, p, "Three things I noticed:", y - 66, base.ink, pal.accent, true);
    field(kit, p, "My intention for the day:", y - 94, base.ink, pal.accent, true);

    y -= 142;
    section(kit, p, "evening", y, (x, yy) => crescent(p, x, yy, pal.accent, base.bg), base.ink, pal.accent);
    field(kit, p, "How did today feel?", y - 38, base.ink, pal.accent);
    field(kit, p, "One moment I appreciated:", y - 66, base.ink, pal.accent);

    y -= 120;
    section(kit, p, "gratitude", y, (x, yy) => leaf(p, x, yy, pal.accent), base.ink, pal.accent);
    for (let k = 0; k < 3; k++) {
      const ly = y - 38 - k * 28;
      p.drawCircle({ x: M + 10, y: ly + 3, size: 1.6, color: pal.accent });
      p.drawLine({ start: { x: M + 20, y: ly - 2 }, end: { x: W - M, y: ly - 2 }, thickness: 0.4, color: pal.accent });
    }
    centreText(p, "Be gentle with today.", 32, kit.serifIt, 9.5, pal.accent);
    void rgb;
  }
  return kit.pdf.save();
}
