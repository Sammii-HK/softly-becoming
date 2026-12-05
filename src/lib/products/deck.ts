import { type Item, text } from "../content/schema";
import { A4, SOFT, centreText, mm, moon, newKit, pageBase, palette, wrap, clean } from "./kit";

const CARD = { w: mm(90), h: mm(65) };
const COLS = 2;
const ROWS = 4;
const PER_SHEET = COLS * ROWS;

function origin(col: number, row: number) {
  const left = (A4.w - COLS * CARD.w) / 2;
  const top = (A4.h - ROWS * CARD.h) / 2;
  return { x: left + col * CARD.w, y: A4.h - top - (row + 1) * CARD.h };
}

/** Printable affirmation deck: cover, how to use, card sheets (2 x 4, cut guides), and one matching back sheet. */
export async function renderAffirmationDeck(items: Item[], title = "Gentle Affirmation Deck"): Promise<Uint8Array> {
  const kit = await newKit(title, "Printable affirmation cards");
  const base = palette("cream");

  let p = pageBase(kit, "lavender");
  moon(p, A4.w / 2, A4.h - 260, 44, palette("lavender").accent);
  centreText(p, title, A4.h / 2, kit.serif, 32, palette("lavender").ink);
  centreText(p, `${items.length} printable cards`, A4.h / 2 - 28, kit.serifIt, 14, palette("lavender").accent);
  centreText(p, "Softly Becoming", 90, kit.sans, 10, palette("lavender").accent);

  p = pageBase(kit, "cream");
  p.drawText("How to use these cards", { x: 56, y: A4.h - 100, size: 26, font: kit.serif, color: base.ink });
  const how = [
    "Print the card sheets at 100%, actual size, on thicker paper if you can. Print the back sheet on the reverse for double sided cards, or leave the backs blank.",
    "Cut along the dotted lines. Each card is 90 by 65 millimetres.",
    "Draw one card each morning, or keep one where you will see it. Read it slowly, out loud if you like.",
    "There is no wrong way to use them. Skip a card that does not feel true today and come back to it later.",
    "These cards are for reflection and journalling. They are not medical or professional advice.",
  ];
  let y = A4.h - 150;
  for (const l of how) { for (const part of wrap(l, kit.serif, 13, A4.w - 112)) { p.drawText(part, { x: 56, y, size: 13, font: kit.serif, color: base.ink }); y -= 19; } y -= 10; }

  const sheets = Math.ceil(items.length / PER_SHEET);
  for (let s = 0; s < sheets; s++) {
    p = pageBase(kit, "cream");
    p.drawRectangle({ x: 0, y: 0, width: A4.w, height: A4.h, color: base.bg });
    for (let k = 0; k < PER_SHEET; k++) {
      const item = items[s * PER_SHEET + k];
      if (!item) break;
      const col = k % COLS;
      const row = Math.floor(k / COLS);
      const { x, y: y0 } = origin(col, row);
      const pal = palette(SOFT[(s * PER_SHEET + k) % SOFT.length]);
      p.drawRectangle({ x, y: y0, width: CARD.w, height: CARD.h, color: pal.bg });
      p.drawRectangle({ x: x + 8, y: y0 + 8, width: CARD.w - 16, height: CARD.h - 16, borderColor: pal.accent, borderWidth: 0.8, opacity: 0, borderOpacity: 0.7 });
      const lines = wrap(text(item), kit.serif, 15, CARD.w - 44);
      const lh = 20;
      let ty = y0 + CARD.h / 2 + ((lines.length - 1) * lh) / 2 - 4;
      for (const l of lines) { centreText(p, l, ty, kit.serif, 15, pal.ink, x + CARD.w / 2); ty -= lh; }
      centreText(p, "SOFTLY BECOMING", y0 + 14, kit.sans, 5.5, pal.accent, x + CARD.w / 2);
    }
    // Dotted cut guides across the whole grid.
    const dash = { dashArray: [3, 3], thickness: 0.4, color: palette("cream").ink };
    for (let c = 0; c <= COLS; c++) { const { x } = origin(c === COLS ? COLS - 1 : c, 0); const xx = c === COLS ? x + CARD.w : x; p.drawLine({ start: { x: xx, y: origin(0, ROWS - 1).y - 6 }, end: { x: xx, y: origin(0, 0).y + CARD.h + 6 }, ...dash }); }
    for (let r = 0; r <= ROWS; r++) { const yy = origin(0, 0).y + CARD.h - r * CARD.h; p.drawLine({ start: { x: origin(0, 0).x - 6, y: yy }, end: { x: origin(COLS - 1, 0).x + CARD.w + 6, y: yy }, ...dash }); }
    centreText(p, `Sheet ${s + 1} of ${sheets}`, 24, kit.sans, 7, palette("cream").accent);
  }

  // Back sheet: same grid, plain pattern, columns mirrored for double sided printing.
  p = pageBase(kit, "cream");
  for (let k = 0; k < PER_SHEET; k++) {
    const col = COLS - 1 - (k % COLS);
    const row = Math.floor(k / COLS);
    const { x, y: y0 } = origin(col, row);
    const pal = palette("lavender");
    p.drawRectangle({ x, y: y0, width: CARD.w, height: CARD.h, color: pal.bg });
    moon(p, x + CARD.w / 2, y0 + CARD.h / 2 + 4, 14, pal.accent);
    centreText(p, "SOFTLY BECOMING", y0 + CARD.h / 2 - 30, kit.sans, 6, pal.accent, x + CARD.w / 2);
  }
  centreText(p, "Back sheet: print on the reverse of a card sheet", 24, kit.sans, 7, palette("cream").accent);
  void clean;
  return kit.pdf.save();
}
