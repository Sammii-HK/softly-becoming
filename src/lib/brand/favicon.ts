import { crescentPath } from "./logo";

const ACCENT = "#8f6fd1";
const PINK = "#f2a6c3";

const spark = (x: number, y: number, s: number) =>
  `M ${x} ${y - s} C ${x + s * 0.15} ${y - s * 0.15} ${x + s * 0.15} ${y - s * 0.15} ${x + s} ${y} C ${x + s * 0.15} ${y + s * 0.15} ${x + s * 0.15} ${y + s * 0.15} ${x} ${y + s} C ${x - s * 0.15} ${y + s * 0.15} ${x - s * 0.15} ${y + s * 0.15} ${x - s} ${y} C ${x - s * 0.15} ${y - s * 0.15} ${x - s * 0.15} ${y - s * 0.15} ${x} ${y - s} Z`;

/** Small-size mark: a solid crescent and two sparkles, no outline or detail, so it holds up at 16 pixels. Transparent background. */
export function faviconSvg(): string {
  const moon = crescentPath([96, 104], 84, [138, 86], 68);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="${moon}" fill="${ACCENT}"/><path d="${spark(160, 48, 30)}" fill="${PINK}"/><path d="${spark(184, 112, 14)}" fill="${ACCENT}"/></svg>`;
}

/** Apple touch icon: the same mark on a soft opaque square (iOS rounds the corners itself). */
export function appleIconSvg(): string {
  const moon = crescentPath([96, 104], 84, [138, 86], 68);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#efe8fb"/><g transform="translate(24 24) scale(0.76)"><path d="${moon}" fill="${ACCENT}"/><path d="${spark(160, 48, 30)}" fill="${PINK}"/><path d="${spark(184, 112, 14)}" fill="${ACCENT}"/></g></svg>`;
}

/** An .ico file holding PNG images (supported by every current browser). */
export function buildIco(images: { size: number; data: Buffer }[]): Buffer {
  const head = Buffer.alloc(6);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  const entries = Buffer.alloc(16 * images.length);
  let offset = 6 + 16 * images.length;
  images.forEach((img, i) => {
    const o = i * 16;
    entries.writeUInt8(img.size >= 256 ? 0 : img.size, o);
    entries.writeUInt8(img.size >= 256 ? 0 : img.size, o + 1);
    entries.writeUInt8(0, o + 2); entries.writeUInt8(0, o + 3);
    entries.writeUInt16LE(1, o + 4); entries.writeUInt16LE(32, o + 6);
    entries.writeUInt32LE(img.data.length, o + 8); entries.writeUInt32LE(offset, o + 12);
    offset += img.data.length;
  });
  return Buffer.concat([head, entries, ...images.map((i) => i.data)]);
}
