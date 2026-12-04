import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { PDFDocument } from "pdf-lib";

/** One PDF page as a PNG, through macOS `sips` (cached under out/etsy/_previews). */
export async function pdfPagePng(pdfPath: string, page: number, width = 1100): Promise<Buffer> {
  const dir = join("out", "etsy", "_previews");
  mkdirSync(dir, { recursive: true });
  const key = `${basename(pdfPath, ".pdf")}-p${page}`;
  const png = join(dir, `${key}.png`);
  if (!existsSync(png)) {
    const src = await PDFDocument.load(readFileSync(pdfPath));
    const one = await PDFDocument.create();
    const [pg] = await one.copyPages(src, [page]);
    one.addPage(pg);
    const tmp = join(dir, `${key}.pdf`);
    writeFileSync(tmp, await one.save());
    execFileSync("sips", ["-s", "format", "png", "-Z", String(width), tmp, "--out", png], { stdio: "ignore" });
  }
  return readFileSync(png);
}

export function pngSize(b: Buffer): { w: number; h: number } {
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
