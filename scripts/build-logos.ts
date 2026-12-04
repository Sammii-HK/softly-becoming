#!/usr/bin/env tsx
// pnpm tsx scripts/build-logos.ts -> out/logo/: SVG and PNG for every mark, layout and colour. Nothing is published.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "@vercel/og";
import { LOGO_THEMES, MARKS, logoSvg, wordmarkSvg, type Layout } from "../src/lib/brand/logo";
import { markDataUri } from "../src/lib/brand/mark";

const OUT = join("out", "logo");
async function png(svg: string, w: number, h: number): Promise<Buffer> {
  const el = { type: "img", props: { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, width: w, height: h, style: { width: w, height: h } } };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Buffer.from(await new ImageResponse(el as any, { width: w, height: h }).arrayBuffer());
}
async function main() {
  mkdirSync(OUT, { recursive: true });
  for (const kind of MARKS) for (const layout of ["mark", "horizontal", "stacked"] as Layout[]) for (const [name, theme] of Object.entries(LOGO_THEMES)) {
    const svg = logoSvg(kind, layout, theme);
    const base = `${kind}-${layout}-${name}`;
    writeFileSync(join(OUT, `${base}.svg`), svg);
    const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)!;
    const w = 1200, h = Math.round((1200 * Number(vb[2])) / Number(vb[1]));
    writeFileSync(join(OUT, `${base}.png`), await png(svg, w, h));
  }
  // Word-only logos: one line and two lines, on colour and on transparent.
  for (const layout of ["one", "two"] as const) for (const [name, theme] of Object.entries(LOGO_THEMES)) for (const bg of [true, false]) {
    const svg = wordmarkSvg(layout, theme, bg);
    const base = `wordmark-${layout}-${name}${bg ? "" : "-transparent"}`;
    writeFileSync(join(OUT, `${base}.svg`), svg);
    const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)!;
    const w = 2000, h = Math.round((2000 * Number(vb[2])) / Number(vb[1]));
    writeFileSync(join(OUT, `${base}.png`), await png(svg, w, h));
  }
  // Instagram profile pictures: 1080 x 1080, the mark centred well inside the circle that Instagram crops to.
  mkdirSync(join(OUT, "profile"), { recursive: true });
  for (const [name, bg] of [["lavender", "#e4dcf8"], ["blush", "#fbe3ee"], ["teal", "#cdeaf0"], ["plum", "#2b2233"]] as const) {
    const theme = name === "plum" ? LOGO_THEMES.plum : name === "teal" ? LOGO_THEMES.teal : LOGO_THEMES.cream;
    const el = { type: "div", props: { style: { width: 1080, height: 1080, display: "flex", alignItems: "center", justifyContent: "center", background: bg }, children: { type: "img", props: { src: markDataUri(theme), width: 760, height: 760, style: { width: 760, height: 760 } } } } };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    writeFileSync(join(OUT, "profile", `instagram-profile-${name}.png`), Buffer.from(await new ImageResponse(el as any, { width: 1080, height: 1080 }).arrayBuffer()));
  }
  console.log(`wrote ${MARKS.length * 3 * Object.keys(LOGO_THEMES).length} logos and 16 wordmarks to ${OUT}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
