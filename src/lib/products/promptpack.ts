import { type Item, text } from "../content/schema";
import { A4, centreText, moon, newKit, pageBase, palette, wrap } from "./kit";

export interface PackSpec { title: string; subtitle: string; theme: string; intro: string[] }

/** One prompt per page with generous writing space. */
export async function renderPromptPack(items: Item[], spec: PackSpec): Promise<Uint8Array> {
  const kit = await newKit(spec.title, spec.subtitle);
  const pal = palette(spec.theme);
  let p = pageBase(kit, spec.theme);
  moon(p, A4.w / 2, A4.h - 260, 44, pal.accent);
  centreText(p, spec.title, A4.h / 2, kit.serif, 32, pal.ink);
  centreText(p, spec.subtitle, A4.h / 2 - 28, kit.serifIt, 14, pal.accent);
  centreText(p, `${items.length} prompts`, A4.h / 2 - 52, kit.sans, 10, pal.accent);
  centreText(p, "Softly Becoming", 90, kit.sans, 10, pal.accent);

  p = pageBase(kit, "cream");
  const base = palette("cream");
  p.drawText("How to use this pack", { x: 56, y: A4.h - 100, size: 26, font: kit.serif, color: base.ink });
  let y = A4.h - 150;
  for (const l of spec.intro) { for (const part of wrap(l, kit.serif, 13, A4.w - 112)) { p.drawText(part, { x: 56, y, size: 13, font: kit.serif, color: base.ink }); y -= 19; } y -= 10; }

  items.forEach((it, i) => {
    const pg = pageBase(kit, "cream");
    pg.drawText(String(i + 1).padStart(2, "0"), { x: 56, y: A4.h - 90, size: 12, font: kit.sans, color: pal.accent });
    let ty = A4.h - 130;
    for (const part of wrap(text(it), kit.serif, 24, A4.w - 112)) { pg.drawText(part, { x: 56, y: ty, size: 24, font: kit.serif, color: base.ink }); ty -= 32; }
    for (let ly = ty - 24; ly > 80; ly -= 28) pg.drawLine({ start: { x: 56, y: ly }, end: { x: A4.w - 56, y: ly }, thickness: 0.5, color: palette("lavender").bg2 });
    centreText(pg, "Softly Becoming", 36, kit.sans, 8, pal.accent);
  });
  return kit.pdf.save();
}
