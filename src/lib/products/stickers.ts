import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "@vercel/og";
import { THEMES, wrapLines } from "../video/typed-card";

const FONT_DIR = join(process.cwd(), "src", "lib", "render", "fonts");
const ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
export const STICKER = { w: 900, h: 360 };

/** A word sticker for GoodNotes and similar apps: a soft pill with the words, on a transparent background. */
export async function renderSticker(textStr: string, themeName: string): Promise<Buffer> {
  const t = THEMES[themeName] ?? THEMES.lavender;
  let size = 76;
  let lines = wrapLines(textStr, 700, size);
  while (lines.length > 2 && size > 48) { size -= 4; lines = wrapLines(textStr, 700, size); }
  const el = {
    type: "div",
    props: {
      style: { width: STICKER.w, height: STICKER.h, display: "flex", alignItems: "center", justifyContent: "center" },
      children: {
        type: "div",
        props: {
          style: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 860, height: 320, borderRadius: 160, background: t.bg, border: `5px solid ${t.accent}`, fontFamily: "EB Garamond", color: t.ink },
          children: lines.map((l) => ({ type: "div", props: { style: { display: "flex", fontSize: size, lineHeight: 1.2 }, children: l } })),
        },
      },
    },
  };
  const fonts = [{ name: "EB Garamond", data: ab(readFileSync(join(FONT_DIR, "EBGaramond-Regular.ttf"))), weight: 400 as const, style: "normal" as const }];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Buffer.from(await new ImageResponse(el as any, { width: STICKER.w, height: STICKER.h, fonts }).arrayBuffer());
}
