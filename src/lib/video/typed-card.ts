// Reels safe zone: wordmark sits above the bottom 380px that the app's caption and buttons cover.
// Typed text cards: a calm background and one line of text that types itself in, then holds. 1080x1920, no b-roll.
// Frames come from @vercel/og (the same renderer as the site's images), measured with opentype so lines never reflow.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import opentype, { type Font } from "@shuding/opentype.js";
import { ImageResponse } from "@vercel/og";
import { type Item, text } from "../content/schema";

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
      style: { width: W, height: H, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: `linear-gradient(165deg, ${theme.bg}, ${theme.bg2})`, fontFamily: "EB Garamond" },
      children: [
        { type: "div", props: { style: { display: "flex", flexDirection: "column", width: 860 }, children: lines.map((_, i) => row(shown[i], i)) } },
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
export async function renderTypedCard(item: Item, outFile: string, themeName = "cream"): Promise<{ frames: number; seconds: number }> {
  const theme = THEMES[themeName] ?? THEMES.cream;
  const body = text(item);
  const { size, lines } = fitSize(body);
  const flat = lines.join(" ");
  const p = plan(flat.length, flat);
  mkdirSync(dirname(outFile), { recursive: true });
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", outFile], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise<void>((res, rej) => { ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))); });
  // Cover image for Reels and TikTok: the finished card, so the grid and the preview show the words, not a blank frame.
  writeFileSync(outFile.replace(/\.mp4$/, "-cover.png"), await png(element(lines, size, flat.length, false, theme)));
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
