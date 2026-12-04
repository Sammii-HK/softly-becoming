// Lucide icons (ISC licence) drawn as vector strokes into a PDF page. Icon data comes from the `lucide` package.
import { LineCapStyle, type PDFPage, type RGB } from "pdf-lib";
import * as lucide from "lucide";

type Node = [string, Record<string, string | number>];

export function toPath(tag: string, a: Record<string, string | number>): string | null {
  const n = (k: string) => Number(a[k] ?? 0);
  switch (tag) {
    case "path": return String(a.d);
    case "line": return `M${n("x1")} ${n("y1")}L${n("x2")} ${n("y2")}`;
    case "polyline": case "polygon": {
      const pts = String(a.points).trim().split(/[\s,]+/).map(Number);
      let d = `M${pts[0]} ${pts[1]}`;
      for (let i = 2; i < pts.length; i += 2) d += `L${pts[i]} ${pts[i + 1]}`;
      return tag === "polygon" ? d + "Z" : d;
    }
    case "circle": { const r = n("r"); return `M${n("cx") - r} ${n("cy")}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
    case "ellipse": { const rx = n("rx"), ry = n("ry"); return `M${n("cx") - rx} ${n("cy")}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`; }
    case "rect": {
      const x = n("x"), y = n("y"), w = n("width"), h = n("height"), r = Math.min(n("rx") || 0, w / 2, h / 2);
      return r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
        : `M${x} ${y}h${w}v${h}h${-w}Z`;
    }
    default: return null;
  }
}

export const iconNames = (): string[] => Object.keys(lucide).filter((k) => Array.isArray((lucide as Record<string, unknown>)[k]));

/** Draw a Lucide icon with its centre at (cx, cy), `size` points wide. */
export function drawIcon(page: PDFPage, name: string, cx: number, cy: number, size: number, color: RGB, strokeWidth = 1.6) {
  const nodes = (lucide as unknown as Record<string, Node[]>)[name];
  if (!Array.isArray(nodes)) throw new Error(`no Lucide icon named ${name}`);
  const scale = size / 24;
  for (const [tag, attrs] of nodes) {
    const d = toPath(tag, attrs);
    if (!d) continue;
    page.drawSvgPath(d, { x: cx - size / 2, y: cy + size / 2, scale, borderColor: color, borderWidth: strokeWidth / scale, borderLineCap: LineCapStyle.Round, opacity: 0 });
  }
}
