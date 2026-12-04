#!/usr/bin/env tsx
// pnpm tsx scripts/build-logos.ts -> out/logo/: SVG and PNG for every mark, layout and colour. Nothing is published.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "@vercel/og";
import { LOGO_THEMES, MARKS, logoSvg, type Layout } from "../src/lib/brand/logo";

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
  console.log(`wrote ${MARKS.length * 3 * Object.keys(LOGO_THEMES).length} logos to ${OUT}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
