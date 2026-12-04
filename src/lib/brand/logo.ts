// Softly Becoming logo options, drawn in code so every size and colour stays crisp. SVG out, text converted to outlines.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import opentype, { type Font } from "@shuding/opentype.js";

export interface LogoTheme { bg: string; ink: string; accent: string; moon: string; blush: string }
export const LOGO_THEMES: Record<string, LogoTheme> = {
  cream: { bg: "#faf7f0", ink: "#3d2f5c", accent: "#8f6fd1", moon: "#c9b3e8", blush: "#f2a6c3" },
  lavender: { bg: "#efe8fb", ink: "#3d2f5c", accent: "#7d5fc4", moon: "#ffffff", blush: "#f2a6c3" },
  teal: { bg: "#dff3f2", ink: "#1f4a4f", accent: "#2a9d9a", moon: "#ffffff", blush: "#f4b6c8" },
  plum: { bg: "#2b2233", ink: "#f3ece0", accent: "#c9b3e8", moon: "#e9ddf7", blush: "#e58bb0" },
};

const f = (n: number) => +n.toFixed(2);

/** Crescent: the part of circle A (centre c1, radius R) not covered by circle B (centre c2, radius r). */
export function crescentPath(c1: [number, number], R: number, c2: [number, number], r: number): string {
  const dx = c2[0] - c1[0], dy = c2[1] - c1[1];
  const d = Math.hypot(dx, dy);
  const a = (R * R - r * r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, R * R - a * a));
  const ux = dx / d, uy = dy / d;
  const mx = c1[0] + a * ux, my = c1[1] + a * uy;
  const p1: [number, number] = [mx + h * uy, my - h * ux];
  const p2: [number, number] = [mx - h * uy, my + h * ux];
  // Long way round the outer circle from p1 to p2 (away from B), then back along B's edge.
  return `M ${f(p1[0])} ${f(p1[1])} A ${R} ${R} 0 1 0 ${f(p2[0])} ${f(p2[1])} A ${r} ${r} 0 0 1 ${f(p1[0])} ${f(p1[1])} Z`;
}

const sparkle = (x: number, y: number, s: number) =>
  `M ${x} ${y - s} C ${x + s * 0.15} ${y - s * 0.15} ${x + s * 0.15} ${y - s * 0.15} ${x + s} ${y} C ${x + s * 0.15} ${y + s * 0.15} ${x + s * 0.15} ${y + s * 0.15} ${x} ${y + s} C ${x - s * 0.15} ${y + s * 0.15} ${x - s * 0.15} ${y + s * 0.15} ${x - s} ${y} C ${x - s * 0.15} ${y - s * 0.15} ${x - s * 0.15} ${y - s * 0.15} ${x} ${y - s} Z`;

export type MarkKind = "sleepy" | "sprout" | "stars";
export const MARKS: MarkKind[] = ["sleepy", "sprout", "stars"];

/** The mark in a 200 x 200 box. */
export function markInner(kind: MarkKind, t: LogoTheme): string {
  const moon = crescentPath([100, 100], 74, [134, 86], 60);
  const body = `<path d="${moon}" fill="${t.moon}" stroke="${t.accent}" stroke-width="5" stroke-linejoin="round"/>`;
  if (kind === "sleepy") {
    return `${body}
<path d="M 46 98 Q 54 108 62 98" fill="none" stroke="${t.ink}" stroke-width="4.5" stroke-linecap="round"/>
<ellipse cx="46" cy="116" rx="8" ry="5.5" fill="${t.blush}" opacity="0.9"/>
<path d="M 52 124 Q 57 130 62 124" fill="none" stroke="${t.ink}" stroke-width="3.5" stroke-linecap="round"/>
<path d="${sparkle(158, 52, 9)}" fill="${t.accent}"/>
<circle cx="170" cy="86" r="3.2" fill="${t.accent}"/>`;
  }
  if (kind === "sprout") {
    return `${body}
<path d="M 134 146 C 134 136 134 126 134 114" fill="none" stroke="${t.accent}" stroke-width="5" stroke-linecap="round"/>
<path d="M 134 118 C 124 116 116 108 116 96 C 128 96 136 104 134 118 Z" fill="${t.blush}" stroke="${t.accent}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M 135 126 C 146 126 154 118 154 106 C 142 106 134 114 135 126 Z" fill="${t.blush}" stroke="${t.accent}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="${sparkle(170, 52, 9)}" fill="${t.accent}"/>
<circle cx="52" cy="104" r="0" fill="none"/>`;
  }
  return `${body}
<path d="${sparkle(152, 62, 13)}" fill="${t.accent}"/>
<path d="${sparkle(176, 108, 8)}" fill="${t.blush}"/>
<path d="${sparkle(150, 128, 7)}" fill="${t.accent}" opacity="0.8"/>`;
}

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
