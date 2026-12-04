// Typed text cards: a calm background and one line of text that types itself in, then holds. 1080x1920, no b-roll.
// Frames come from @vercel/og (the same renderer as the site's images), measured with opentype so lines never reflow.
import { readFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import opentype from "@shuding/opentype.js";
import { ImageResponse } from "@vercel/og";
import { type Item, text } from "../content/schema";

export const W = 1080;
export const H = 1920;
export const FPS = 24;

export interface Theme { bg: string; ink: string; accent: string }
export const THEMES: Record<string, Theme> = {
  cream: { bg: "#faf7f0", ink: "#38302c", accent: "#8a6fb0" },
  plum: { bg: "#2b2233", ink: "#f3ece0", accent: "#c9b3e8" },
};

const FONT_DIR = join(process.cwd(), "src", "lib", "render", "fonts");
const read = (f: string) => readFileSync(join(FONT_DIR, f));
let measureFont: opentype.Font | null = null;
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

/** Biggest size (down to 56px) that keeps the card to 7 lines or fewer. */
export function fitSize(s: string, maxWidth = 840): { size: number; lines: string[] } {
  for (let size = 96; size >= 56; size -= 4) {
    const lines = wrapLines(s, maxWidth, size);
    if (lines.length <= 7) return { size, lines };
  }
  return { size: 56, lines: wrapLines(s, maxWidth, 56) };
}

export interface Plan { typedAt: number[]; totalFrames: number }

/** How many characters are visible at each frame: a short lead-in, steady typing with small pauses at punctuation, then a hold. */
export function plan(chars: number, textStr: string, opts = { cps: 15, leadS: 0.8, holdS: 2.8 }): Plan {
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

function element(lines: string[], size: number, visible: number, cursorOn: boolean, theme: Theme) {
  let left = visible;
  const shown: string[] = [];
  for (const l of lines) {
    if (left <= 0) { shown.push(""); continue; }
    const take = Math.min(left, l.length);
    shown.push(l.slice(0, take));
    left -= take + 1; // the space the wrap removed
  }
  const lastIdx = Math.max(0, shown.findLastIndex((s) => s.length > 0));
  const row = (s: string, i: number) => ({
    type: "div",
    props: {
      style: { display: "flex", alignItems: "center", height: size * 1.35 },
      children: [
        { type: "span", props: { style: { whiteSpace: "pre", fontSize: size, color: theme.ink }, children: s || " " } },
        i === lastIdx && cursorOn && visible > 0
          ? { type: "div", props: { style: { width: 5, height: size * 0.85, marginLeft: 8, background: theme.accent } } }
          : null,
      ].filter(Boolean),
    },
  });
  return {
    type: "div",
    props: {
      style: { width: W, height: H, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: theme.bg, fontFamily: "EB Garamond" },
      children: [
        { type: "div", props: { style: { display: "flex", flexDirection: "column", width: 840 }, children: lines.map((_, i) => row(shown[i], i)) } },
        { type: "div", props: { style: { position: "absolute", bottom: 150, display: "flex", fontFamily: "Manrope", fontSize: 28, letterSpacing: 6, color: theme.accent }, children: "SOFTLY BECOMING" } },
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
export async function renderTypedCard(item: Item, outFile: string, themeName = "cream"): Promise<{ frames: number; seconds: number }> {
  const theme = THEMES[themeName] ?? THEMES.cream;
  const body = text(item);
  const { size, lines } = fitSize(body);
  const flat = lines.join(" ");
  const p = plan(flat.length, flat);
  mkdirSync(dirname(outFile), { recursive: true });
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", outFile], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise<void>((res, rej) => { ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))); });
  const cache = new Map<string, Buffer>();
  for (let f = 0; f < p.totalFrames; f++) {
    const visible = p.typedAt[f];
    const typing = visible < flat.length;
    const cursorOn = typing || Math.floor(f / 12) % 2 === 0; // steady while typing, then blinks
    const key = `${visible}:${cursorOn}`;
    let buf = cache.get(key);
    if (!buf) { buf = await png(element(lines, size, visible, cursorOn, theme)); cache.set(key, buf); }
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await done;
  return { frames: p.totalFrames, seconds: p.totalFrames / FPS };
}
