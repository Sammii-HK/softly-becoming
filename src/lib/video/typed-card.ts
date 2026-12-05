// Reels safe zone: wordmark sits above the bottom 380px that the app's caption and buttons cover.
// Typed text cards: a calm background and one line of text that types itself in, then holds. 1080x1920, no b-roll.
// Frames come from @vercel/og (the same renderer as the site's images), measured with opentype so lines never reflow.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import opentype, { type Font } from "@shuding/opentype.js";
import { ImageResponse } from "@vercel/og";
import { type Item, text } from "../content/schema";
import { toPath } from "../products/icons";
import * as lucide from "lucide";

export const W = 1080;
export const H = 1920;
export const FPS = 24;

export interface Theme { bg: string; bg2: string; ink: string; accent: string }
/** Calm, soft colours only: no browns, no greens. */
export const THEMES: Record<string, Theme> = {
  cream: { bg: "#faf7f0", bg2: "#f6f1fa", ink: "#38302c", accent: "#8a6fb0" },
  plum: { bg: "#2b2233", bg2: "#3a2b46", ink: "#f3ece0", accent: "#c9b3e8" },
  blush: { bg: "#fdeef2", bg2: "#fbe3ee", ink: "#4a2f45", accent: "#d9779a" },
  lavender: { bg: "#efe8fb", bg2: "#e4dcf8", ink: "#3d2f5c", accent: "#8f6fd1" },
  teal: { bg: "#dff3f2", bg2: "#cdeaf0", ink: "#1f4a4f", accent: "#2a9d9a" },
  periwinkle: { bg: "#e6ebfd", bg2: "#dfe0fa", ink: "#2f3a66", accent: "#6f83e0" },
  mauve: { bg: "#f4e6f1", bg2: "#ead9f0", ink: "#4d2f4f", accent: "#b36bb0" },
  twilight: { bg: "#1f3a45", bg2: "#2a3566", ink: "#e6f6f6", accent: "#8fd6e0" },
};

const FONT_DIR = join(process.cwd(), "src", "lib", "render", "fonts");
const read = (f: string) => readFileSync(join(FONT_DIR, f));
let measureFont: Font | null = null;
const font = () => (measureFont ??= opentype.parse(read("EBGaramond-Regular.ttf").buffer.slice(0) as ArrayBuffer));
const ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;

export const widthOf = (s: string, size: number) => font().getAdvanceWidth(s, size);

/** Greedy wrap by measured width. */
export function wrapLines(s: string, maxWidth: number, size: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (widthOf(next, size) > maxWidth && line) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** Biggest size (116px down to 56px) that keeps the card to 7 lines or fewer. */
export function fitSize(s: string, maxWidth = 860): { size: number; lines: string[] } {
  for (let size = 116; size >= 56; size -= 4) {
    const lines = wrapLines(s, maxWidth, size);
    if (lines.length <= 7) return { size, lines };
  }
  return { size: 56, lines: wrapLines(s, maxWidth, 56) };
}

/**
 * Opening frames: the finished card for a moment, then it fades out and the typing starts. Instagram builds a reel's grid
 * thumbnail from the FIRST frame, and a card that starts blank shows as a blank square on the profile (Sammii, 5 Dec 2026:
 * "right now its just blank on my grid"). Frame 0 is therefore the whole line, fully visible. The peek is also a hook: the
 * viewer can read the line at once, and the typing then repeats it for emphasis.
 */
export function introAlphas(poster = 10, fade = 7, blank = 3): number[] {
  return [...Array(poster).fill(1), ...Array.from({ length: fade }, (_, i) => +(1 - (i + 1) / (fade + 1)).toFixed(3)), ...Array(blank).fill(0)];
}

export interface Plan { typedAt: number[]; totalFrames: number }

/** How many characters are visible at each frame: a very short lead-in (the first second decides whether people stay), steady typing with small pauses at punctuation, then a hold. */
export function plan(chars: number, textStr: string, opts = { cps: 15, leadS: 0.25, holdS: 2.8 }): Plan {
  const lead = Math.round(opts.leadS * FPS);
  const typedAt: number[] = Array(lead).fill(0);
  let t = 0; // seconds into typing
  const stamps: number[] = [];
  for (let i = 0; i < chars; i++) {
    stamps.push(t);
    t += 1 / opts.cps + (/[.,?!]/.test(textStr[i]) ? 0.28 : 0);
  }
  const typingFrames = Math.ceil(t * FPS) + 1;
  for (let f = 0; f < typingFrames; f++) {
    const sec = f / FPS;
    typedAt.push(stamps.filter((s) => s <= sec).length);
  }
  const hold = Math.round(opts.holdS * FPS);
  for (let f = 0; f < hold; f++) typedAt.push(chars);
  return { typedAt, totalFrames: typedAt.length };
}

export type Layout = "left" | "center" | "top" | "icon";
export type Backdrop = "plain" | "orbs" | "stars";
export interface CardStyle { layout: Layout; backdrop: Backdrop; icon?: string; cps?: number }
export const DEFAULT_STYLE: CardStyle = { layout: "left", backdrop: "plain" };

const dataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
/** A Lucide icon as an SVG image in the theme's accent colour. */
export function lucideUri(name: string, color: string): string {
  const nodes = (lucide as unknown as Record<string, [string, Record<string, string | number>][]>)[name];
  if (!Array.isArray(nodes)) throw new Error(`no Lucide icon ${name}`);
  const body = nodes.map(([tag, a]) => { const d = toPath(tag, a); return d ? `<path d="${d}"/>` : ""; }).join("");
  return dataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`);
}
const sparkUri = (color: string) =>
  dataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 3 C21 17 23 19 37 20 C23 21 21 23 20 37 C19 23 17 21 3 20 C17 19 19 17 20 3 Z" fill="${color}"/></svg>`);

const STAR_SPOTS: [number, number, number][] = [[140, 260, 44], [880, 340, 30], [220, 1480, 34], [850, 1380, 52], [520, 190, 26], [930, 980, 24]];

function backdrop(kind: Backdrop, theme: Theme): unknown[] {
  if (kind === "orbs") {
    const orb = (x: number, y: number, r: number) => ({ type: "div", props: { style: { position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, ${theme.accent}33 0%, ${theme.accent}00 70%)` } } });
    return [orb(150, 300, 380), orb(940, 1500, 440), orb(900, 700, 220)];
  }
  if (kind === "stars") {
    return STAR_SPOTS.map(([x, y, s], i) => ({ type: "img", props: { src: sparkUri(i % 2 ? theme.accent : theme.ink), width: s, height: s, style: { position: "absolute", left: x, top: y, width: s, height: s, opacity: i % 2 ? 0.8 : 0.25 } } }));
  }
  return [];
}

function element(lines: string[], size: number, visible: number, cursorOn: boolean, theme: Theme, style: CardStyle = DEFAULT_STYLE, textOpacity = 1) {
  let left = visible;
  const shown: string[] = [];
  for (const l of lines) {
    if (left <= 0) { shown.push(""); continue; }
    const take = Math.min(left, l.length);
    shown.push(l.slice(0, take));
    left -= take + 1; // the space the wrap removed
  }
  const lastIdx = Math.max(0, shown.findLastIndex((s) => s.length > 0));
  const row = (s: string, i: number) => {
    // Centred lines are offset by their finished width, so nothing moves while the text types.
    const pad = style.layout === "center" ? Math.max(0, (860 - widthOf(lines[i], size)) / 2) : 0;
    return {
      type: "div",
      props: {
        style: { display: "flex", alignItems: "center", height: size * 1.35, paddingLeft: pad },
        children: [
          { type: "span", props: { style: { whiteSpace: "pre", fontSize: size, color: theme.ink, opacity: textOpacity }, children: s || " " } },
          i === lastIdx && cursorOn && visible > 0
            ? { type: "div", props: { style: { width: 5, height: size * 0.85, marginLeft: 8, background: theme.accent } } }
            : null,
        ].filter(Boolean),
      },
    };
  };
  const hasIcon = (style.layout === "icon" || style.layout === "top") && style.icon;
  const iconEl = hasIcon ? { type: "img", props: { src: lucideUri(style.icon!, theme.accent), width: style.layout === "top" ? 96 : 130, height: style.layout === "top" ? 96 : 130, style: { width: style.layout === "top" ? 96 : 130, height: style.layout === "top" ? 96 : 130, marginBottom: 54 } } } : null;
  const block = { type: "div", props: { style: { display: "flex", flexDirection: "column", width: 860, alignItems: style.layout === "icon" ? "flex-start" : "stretch" }, children: [iconEl, ...lines.map((_, i) => row(shown[i], i))].filter(Boolean) } };
  return {
    type: "div",
    props: {
      style: { width: W, height: H, display: "flex", flexDirection: "column", justifyContent: style.layout === "top" ? "flex-start" : "center", paddingTop: style.layout === "top" ? 420 : 0, alignItems: "center", background: `linear-gradient(165deg, ${theme.bg}, ${theme.bg2})`, fontFamily: "EB Garamond", position: "relative" },
      children: [
        ...backdrop(style.backdrop, theme),
        block,
        { type: "div", props: { style: { position: "absolute", bottom: 380, display: "flex", fontFamily: "Manrope", fontSize: 28, letterSpacing: 6, color: theme.accent }, children: "SOFTLY BECOMING" } },
      ],
    },
  };
}

async function png(el: unknown): Promise<Buffer> {
  const fonts = [
    { name: "EB Garamond", data: ab(read("EBGaramond-Regular.ttf")), weight: 400 as const, style: "normal" as const },
    { name: "Manrope", data: ab(read("Manrope-Regular.ttf")), weight: 400 as const, style: "normal" as const },
  ];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = new ImageResponse(el as any, { width: W, height: H, fonts });
  return Buffer.from(await res.arrayBuffer());
}

/** Render one item as an MP4. Returns frame count. Nothing is uploaded or posted. */
export async function renderTypedCard(item: Item, outFile: string, themeName = "cream", style: CardStyle = DEFAULT_STYLE): Promise<{ frames: number; seconds: number }> {
  const theme = THEMES[themeName] ?? THEMES.cream;
  const body = text(item);
  const { size, lines } = fitSize(body);
  const flat = lines.join(" ");
  const p = plan(flat.length, flat, { cps: style.cps ?? 15, leadS: 0, holdS: 2.8 });
  mkdirSync(dirname(outFile), { recursive: true });
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", outFile], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise<void>((res, rej) => { ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))); });
  // Cover image for Reels and TikTok: the finished card, so the grid and the preview show the words, not a blank frame.
  writeFileSync(outFile.replace(/\.mp4$/, "-cover.png"), await png(element(lines, size, flat.length, false, theme, style)));
  const cache = new Map<string, Buffer>();
  const intro = introAlphas();
  for (const a of intro) {
    const key = `intro:${a}`;
    let buf = cache.get(key);
    if (!buf) { buf = await png(element(lines, size, flat.length, false, theme, style, a)); cache.set(key, buf); }
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  for (let f = 0; f < p.totalFrames; f++) {
    const visible = p.typedAt[f];
    const typing = visible < flat.length;
    const cursorOn = typing || Math.floor(f / 12) % 2 === 0; // steady while typing, then blinks
    const key = `${visible}:${cursorOn}`;
    let buf = cache.get(key);
    if (!buf) { buf = await png(element(lines, size, visible, cursorOn, theme, style)); cache.set(key, buf); }
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await done;
  return { frames: p.totalFrames + intro.length, seconds: (p.totalFrames + intro.length) / FPS };
}
