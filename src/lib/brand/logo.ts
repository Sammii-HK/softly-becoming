// Softly Becoming logo options, drawn in code so every size and colour stays crisp. SVG out, text converted to outlines.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import opentype, { type Font } from "@shuding/opentype.js";

import { LOGO_THEMES, MARKS, crescentPath, markInner, type LogoTheme, type MarkKind } from "./mark";
export { LOGO_THEMES, MARKS, crescentPath, markInner, type LogoTheme, type MarkKind };
const f = (n: number) => +n.toFixed(2);

let font: Font | null = null;
function loadFont() {
  const b = readFileSync(join(process.cwd(), "src", "lib", "render", "fonts", "EBGaramond-Regular.ttf"));
  return (font ??= opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer));
}
// The font typings expose only getAdvanceWidth; the runtime object also has getPath.
type FontWithPath = { getAdvanceWidth(t: string, s: number): number; getPath(t: string, x: number, y: number, s: number): { toPathData(d?: number): string } };

export function textPath(text: string, x: number, baseline: number, size: number): { d: string; width: number } {
  const ft = loadFont() as unknown as FontWithPath;
  return { d: ft.getPath(text, x, baseline, size).toPathData(2), width: ft.getAdvanceWidth(text, size) };
}

export type Layout = "mark" | "horizontal" | "stacked";

/** A complete logo as an SVG string. */
export function logoSvg(kind: MarkKind, layout: Layout, t: LogoTheme, withBg = true): string {
  const bg = (w: number, h: number) => (withBg ? `<rect width="${w}" height="${h}" fill="${t.bg}"/>` : "");
  if (layout === "mark") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="1200" height="1200">${bg(240, 240)}<g transform="translate(20 20)">${markInner(kind, t)}</g></svg>`;
  }
  if (layout === "horizontal") {
    const size = 70;
    const a = textPath("Softly", 0, 0, size);
    const w = textPath("Becoming", 0, 0, size);
    const textW = Math.max(a.width, w.width);
    const W = 240 + textW + 80;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} 240" width="${Math.round(W * 5)}" height="1200">${bg(W, 240)}
<g transform="translate(20 20)">${markInner(kind, t)}</g>
<g transform="translate(230 112)"><path d="${a.d}" fill="${t.ink}"/></g>
<g transform="translate(230 182)"><path d="${w.d}" fill="${t.accent}"/></g></svg>`;
  }
  const size = 64;
  const wm = textPath("Softly Becoming", 0, 0, size);
  const W = Math.max(wm.width + 80, 340);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} 340" width="${Math.round(W * 3.5)}" height="1190">${bg(W, 340)}
<g transform="translate(${f((W - 200) / 2)} 20)">${markInner(kind, t)}</g>
<g transform="translate(${f((W - wm.width) / 2)} 300)"><path d="${wm.d}" fill="${t.ink}"/></g></svg>`;
}

const sparkleD = (x: number, y: number, s: number) =>
  `M ${f(x)} ${f(y - s)} C ${f(x + s * 0.15)} ${f(y - s * 0.15)} ${f(x + s * 0.15)} ${f(y - s * 0.15)} ${f(x + s)} ${f(y)} C ${f(x + s * 0.15)} ${f(y + s * 0.15)} ${f(x + s * 0.15)} ${f(y + s * 0.15)} ${f(x)} ${f(y + s)} C ${f(x - s * 0.15)} ${f(y + s * 0.15)} ${f(x - s * 0.15)} ${f(y + s * 0.15)} ${f(x - s)} ${f(y)} C ${f(x - s * 0.15)} ${f(y - s * 0.15)} ${f(x - s * 0.15)} ${f(y - s * 0.15)} ${f(x)} ${f(y - s)} Z`;

/** Word-only logo: "Softly Becoming" in outlines, the dot of the i in Becoming is a sparkle, and a small sparkle floats at the end. */
export function wordmarkSvg(layout: "one" | "two", t: LogoTheme, withBg = true): string {
  const size = 120;
  const ft = loadFont() as unknown as { getAdvanceWidth(t: string, s: number): number };
  const pad = 70;
  const piece = (text: string, x: number, base: number) => {
    // Becoming is written with a dotless i; the sparkle takes the dot's place.
    const w = textPath(text, x, base, size);
    let dot = "";
    const at = text.indexOf("ı");
    if (at >= 0) {
      // Centre of the dotless i stem: right edge of the text up to and including it, minus half the glyph width.
      type BB = { getBoundingBox(): { x1: number; x2: number } };
      const bb = (str: string) => (ft as unknown as { getPath(t: string, x: number, y: number, s: number): BB }).getPath(str, 0, 0, size).getBoundingBox();
      const upto = bb(text.slice(0, at + 1));
      const glyph = bb("\u0131");
      const cx = x + upto.x2 - (glyph.x2 - glyph.x1) / 2;
      dot = `<path d="${sparkleD(cx, base - size * 0.53, size * 0.115)}" fill="${t.accent}"/>`;
    }
    return { svg: `<path d="${w.d}" fill="${t.ink}"/>${dot}`, width: w.width };
  };
  if (layout === "one") {
    const soft = piece("Softly ", pad, pad + size * 0.8);
    const becoming = piece("Becomıng", pad + soft.width, pad + size * 0.8);
    const W = pad + soft.width + becoming.width + pad + size * 0.25;
    const H = pad * 2 + size * 1.1;
    const end = `<path d="${sparkleD(pad + soft.width + becoming.width + size * 0.17, pad + size * 0.12, size * 0.1)}" fill="${t.blush}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}">${withBg ? `<rect width="${f(W)}" height="${f(H)}" fill="${t.bg}"/>` : ""}${soft.svg}${becoming.svg}${end}</svg>`;
  }
  const a = piece("Softly", 0, 0);
  const b = piece("Becomıng", 0, 0);
  const wA = ft.getAdvanceWidth("Softly", size);
  const wB = ft.getAdvanceWidth("Becomıng", size);
  const W = Math.max(wA, wB) + pad * 2 + size * 0.25;
  const H = pad * 2 + size * 2.1;
  const l1 = piece("Softly", (W - wA) / 2, pad + size * 0.8);
  const l2 = piece("Becomıng", (W - wB) / 2, pad + size * 1.9);
  void a; void b;
  const end = `<path d="${sparkleD((W + wB) / 2 + size * 0.17, pad + size * 1.12, size * 0.1)}" fill="${t.blush}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}">${withBg ? `<rect width="${f(W)}" height="${f(H)}" fill="${t.bg}"/>` : ""}${l1.svg}${l2.svg}${end}</svg>`;
}
