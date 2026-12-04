import { A4, centreText, newKit, pageBase, palette } from "./kit";

/** 30 day mood, energy and small wins tracker on one A4 page, plus a how-to line. */
export async function renderTracker(title = "30 Day Small Wins Tracker"): Promise<Uint8Array> {
  const kit = await newKit(title, "Printable mood, energy and small wins tracker");
  const pal = palette("blush");
  const p = pageBase(kit, "cream");
  const base = palette("cream");
  p.drawText(title, { x: 48, y: A4.h - 70, size: 24, font: kit.serif, color: base.ink });
  p.drawText("Colour in a circle for mood and energy (1 low, 5 high). Write one small win, however small.", { x: 48, y: A4.h - 92, size: 9.5, font: kit.sans, color: pal.accent });
  const top = A4.h - 120;
  const rowH = 21.8;
  const cols = { day: 48, mood: 82, energy: 192, win: 300 };
  p.drawText("Day", { x: cols.day, y: top, size: 9, font: kit.sans, color: pal.accent });
  p.drawText("Mood", { x: cols.mood, y: top, size: 9, font: kit.sans, color: pal.accent });
  p.drawText("Energy", { x: cols.energy, y: top, size: 9, font: kit.sans, color: pal.accent });
  p.drawText("One small win", { x: cols.win, y: top, size: 9, font: kit.sans, color: pal.accent });
  for (let d = 1; d <= 30; d++) {
    const y = top - d * rowH;
    if (d % 2 === 0) p.drawRectangle({ x: 40, y: y - 6, width: A4.w - 80, height: rowH, color: pal.bg, opacity: 0.8 });
    p.drawText(String(d), { x: cols.day + 4, y, size: 10, font: kit.serif, color: base.ink });
    for (let k = 0; k < 5; k++) {
      p.drawCircle({ x: cols.mood + 8 + k * 20, y: y + 3, size: 6, borderColor: pal.accent, borderWidth: 0.8, opacity: 0 });
      p.drawCircle({ x: cols.energy + 8 + k * 20, y: y + 3, size: 6, borderColor: pal.accent, borderWidth: 0.8, opacity: 0 });
    }
    p.drawLine({ start: { x: cols.win, y: y - 2 }, end: { x: A4.w - 48, y: y - 2 }, thickness: 0.4, color: pal.accent });
  }
  centreText(p, "Softly Becoming", 22, kit.sans, 8, pal.accent);
  return kit.pdf.save();
}
