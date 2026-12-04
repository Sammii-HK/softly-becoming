#!/usr/bin/env tsx
// pnpm tsx scripts/build-favicon.ts [--install]
// Writes out/favicon/. With --install it also replaces src/app/favicon.ico and adds src/app/icon.svg and apple-icon.png
// (Next.js picks these up by name). Nothing is deployed.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "@vercel/og";
import { appleIconSvg, buildIco, faviconSvg } from "../src/lib/brand/favicon";

const OUT = join("out", "favicon");
async function png(svg: string, size: number): Promise<Buffer> {
  const el = { type: "img", props: { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, width: size, height: size, style: { width: size, height: size } } };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Buffer.from(await new ImageResponse(el as any, { width: size, height: size }).arrayBuffer());
}
async function main() {
  mkdirSync(OUT, { recursive: true });
  const fav = faviconSvg();
  writeFileSync(join(OUT, "icon.svg"), fav);
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map(async (s) => ({ size: s, data: await png(fav, s) })));
  writeFileSync(join(OUT, "favicon.ico"), buildIco(pngs));
  for (const p of pngs) writeFileSync(join(OUT, `favicon-${p.size}.png`), p.data);
  writeFileSync(join(OUT, "icon-192.png"), await png(fav, 192));
  writeFileSync(join(OUT, "icon-512.png"), await png(fav, 512));
  writeFileSync(join(OUT, "apple-icon.png"), await png(appleIconSvg(), 180));
  console.log("wrote out/favicon/: icon.svg, favicon.ico (16, 32, 48), icon-192, icon-512, apple-icon (180)");
  if (process.argv.includes("--install")) {
    copyFileSync(join(OUT, "favicon.ico"), join("src", "app", "favicon.ico"));
    copyFileSync(join(OUT, "icon.svg"), join("src", "app", "icon.svg"));
    copyFileSync(join(OUT, "apple-icon.png"), join("src", "app", "apple-icon.png"));
    console.log("installed into src/app/");
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
