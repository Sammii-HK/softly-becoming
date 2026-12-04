import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "@vercel/og";
import { THEMES } from "../video/typed-card";
import { pngSize } from "./previews";
import type { Listing } from "./listings";

export const IMG = { w: 2000, h: 1500 };
const FONT_DIR = join(process.cwd(), "src", "lib", "render", "fonts");
const ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
const fonts = () => [
  { name: "EB Garamond", data: ab(readFileSync(join(FONT_DIR, "EBGaramond-Regular.ttf"))), weight: 400 as const, style: "normal" as const },
  { name: "Manrope", data: ab(readFileSync(join(FONT_DIR, "Manrope-Regular.ttf"))), weight: 400 as const, style: "normal" as const },
  { name: "Manrope", data: ab(readFileSync(join(FONT_DIR, "Manrope-Bold.ttf"))), weight: 700 as const, style: "normal" as const },
];

type El = { type: string; props: Record<string, unknown> };
const div = (style: Record<string, unknown>, children?: unknown): El => ({ type: "div", props: { style: { display: "flex", ...style }, children } });
const picture = (b: Buffer, height: number, extra: Record<string, unknown> = {}): El => {
  const { w, h } = pngSize(b);
  const width = Math.round((height * w) / h);
  return { type: "img", props: { src: `data:image/png;base64,${b.toString("base64")}`, width, height, style: { width, height, borderRadius: 14, boxShadow: "0 22px 50px rgba(60,40,90,0.28)", ...extra } } };
};

function frame(theme: string, body: unknown, heading?: string): El {
  const t = THEMES[theme] ?? THEMES.lavender;
  return div({ width: IMG.w, height: IMG.h, background: `linear-gradient(160deg, ${t.bg}, ${t.bg2})`, flexDirection: "column", fontFamily: "Manrope", color: t.ink, padding: 90, position: "relative" }, [
    div({ justifyContent: "space-between", alignItems: "center", fontSize: 26, letterSpacing: 8, color: t.accent }, [div({}, "SOFTLY BECOMING"), div({}, "INSTANT DIGITAL DOWNLOAD")]),
    heading ? div({ fontFamily: "EB Garamond", fontSize: 112, marginTop: 60 }, heading) : null,
    div({ flex: 1, marginTop: heading ? 30 : 0 }, body),
  ].filter(Boolean));
}

const card = (t: { bg: string; accent: string; ink: string }, children: unknown, style: Record<string, unknown> = {}) =>
  div({ background: "#ffffff", borderRadius: 28, padding: 60, flexDirection: "column", border: `3px solid ${t.accent}`, ...style }, children);

async function render(el: El): Promise<Buffer> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Buffer.from(await new ImageResponse(el as any, { width: IMG.w, height: IMG.h, fonts: fonts() }).arrayBuffer());
}

/** Five listing images, 2000 x 1500: cover, a look inside, what is included, how it works, details. */
export async function listingImages(l: Listing, previews: Buffer[], fileLine: string): Promise<Buffer[]> {
  const t = THEMES[l.theme] ?? THEMES.lavender;
  const hero = previews[0];
  const [p1, p2, p3] = [previews[1] ?? hero, previews[2] ?? previews[1] ?? hero, previews[3] ?? previews[2] ?? hero];
  const out: Buffer[] = [];
  const hs = pngSize(hero);
  const wide = hs.w / hs.h > 1.8; // stickers: show a grid instead of stacked pages
  const grid = (n: number, cols: number, w: number) => {
    const pics = previews.slice(0, n);
    const rows: Buffer[][] = [];
    for (let i = 0; i < pics.length; i += cols) rows.push(pics.slice(i, i + cols));
    return div({ flexDirection: "column", justifyContent: "center", alignItems: "center" }, rows.map((r) =>
      div({ marginBottom: 24 }, r.map((b) => div({ marginRight: 24, marginLeft: 0 }, picture(b, Math.round((w * pngSize(b).h) / pngSize(b).w), { borderRadius: 40, boxShadow: "0 12px 30px rgba(60,40,90,0.18)" }))))));
  };

  if (wide) {
    out.push(await render(frame(l.theme, [
      div({ flexDirection: "column", width: 800, justifyContent: "center" }, [
        div({ fontFamily: "EB Garamond", fontSize: 120, lineHeight: 1.1 }, l.name),
        div({ fontSize: 34, marginTop: 40, lineHeight: 1.5, color: t.accent }, l.intro),
        div({ marginTop: 50, fontSize: 28, background: t.accent, color: "#ffffff", padding: "16px 34px", borderRadius: 60, alignSelf: "flex-start" }, fileLine),
      ]),
      div({ flex: 1, justifyContent: "center", alignItems: "center" }, grid(6, 2, 460)),
    ])));
    out.push(await render(frame(l.theme, div({ flex: 1, justifyContent: "center", alignItems: "center" }, grid(6, 3, 520)), "A look inside")));
  } else {
  out.push(await render(frame(l.theme, [
    div({ flexDirection: "column", width: 900, justifyContent: "center" }, [
      div({ fontFamily: "EB Garamond", fontSize: 120, lineHeight: 1.1 }, l.name),
      div({ fontSize: 34, marginTop: 40, lineHeight: 1.5, color: t.accent }, l.intro),
      div({ marginTop: 50, fontSize: 28, background: t.accent, color: "#ffffff", padding: "16px 34px", borderRadius: 60, alignSelf: "flex-start" }, fileLine),
    ]),
    div({ flex: 1, justifyContent: "center", alignItems: "center", position: "relative" }, [
      div({ position: "absolute", transform: "rotate(-6deg)", left: 40, top: 10 }, picture(p1, 900)),
      div({ position: "absolute", transform: "rotate(3deg)", left: 230, top: 60 }, picture(hero, 1000)),
    ]),
  ])));

  out.push(await render(frame(l.theme, div({ flex: 1, alignItems: "center", justifyContent: "space-around" }, [picture(p1, 880), picture(p2, 880), picture(p3, 880)]), "A look inside")));
  }

  out.push(await render(frame(l.theme, card(t, l.includes.map((x) => div({ fontSize: 46, lineHeight: 1.4, marginBottom: 26 }, `\u2022  ${x}`)), { marginTop: 20 }), "What is included")));

  out.push(await render(frame(l.theme, div({ flex: 1, justifyContent: "space-between", alignItems: "center" }, l.howTo.map((x, i) =>
    card(t, [div({ fontFamily: "EB Garamond", fontSize: 150, color: t.accent }, String(i + 1)), div({ fontSize: 44, lineHeight: 1.4, marginTop: 20 }, x)], { width: 560, height: 620 }))), "How it works")));

  out.push(await render(frame(l.theme, card(t, [...l.details.map((x) => div({ fontSize: 42, lineHeight: 1.45, marginBottom: 28 }, x)), div({ fontSize: 32, color: t.accent, marginTop: 20 }, fileLine)], { marginTop: 20 }), "Good to know")));
  return out;
}
