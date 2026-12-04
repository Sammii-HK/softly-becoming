import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "@vercel/og";
import { THEMES, wrapLines } from "../video/typed-card";

export const PHONE = { w: 1290, h: 2796 };
const FONT_DIR = join(process.cwd(), "src", "lib", "render", "fonts");
const ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;

/** Phone lock screen wallpaper: the clock lives in the top third, so the words sit in the lower middle. */
export async function renderWallpaper(textStr: string, themeName: string): Promise<Buffer> {
  const theme = THEMES[themeName] ?? THEMES.cream;
  let size = 120;
  let lines = wrapLines(textStr, 940, size);
  while (lines.length > 6 && size > 64) { size -= 4; lines = wrapLines(textStr, 940, size); }
  const el = {
    type: "div",
    props: {
      style: { width: PHONE.w, height: PHONE.h, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", paddingBottom: 640, background: `linear-gradient(170deg, ${theme.bg}, ${theme.bg2})`, fontFamily: "EB Garamond" },
      children: [
        { type: "div", props: { style: { display: "flex", flexDirection: "column", width: 940 }, children: lines.map((l) => ({ type: "div", props: { style: { display: "flex", fontSize: size, color: theme.ink, lineHeight: 1.3 }, children: l } })) } },
        { type: "div", props: { style: { display: "flex", marginTop: 70, fontFamily: "Manrope", fontSize: 30, letterSpacing: 7, color: theme.accent }, children: "SOFTLY BECOMING" } },
      ],
    },
  };
  const fonts = [
    { name: "EB Garamond", data: ab(readFileSync(join(FONT_DIR, "EBGaramond-Regular.ttf"))), weight: 400 as const, style: "normal" as const },
    { name: "Manrope", data: ab(readFileSync(join(FONT_DIR, "Manrope-Regular.ttf"))), weight: 400 as const, style: "normal" as const },
  ];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Buffer.from(await new ImageResponse(el as any, { width: PHONE.w, height: PHONE.h, fonts }).arrayBuffer());
}
