import { Item } from "./schema";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** One static page to read and pick from. Cards show id, format, theme and source. */
export function contactSheet(title: string, items: Item[]): string {
  const cards = items.map((i) => `<article><small>${i.format} · ${i.theme ?? "general"} · ${i.source} · ${esc(i.id)}</small><p>${i.lines.map(esc).join("<br>")}</p></article>`).join("\n");
  return `<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>
body{background:#faf7f0;color:#38302c;font:17px/1.5 Georgia,serif;margin:0;padding:32px;max-width:980px;margin-inline:auto}
h1{font-weight:400}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
article{background:#fff;border:1px solid #e4dccb;border-radius:12px;padding:18px}small{color:#8a7f8f;font:12px system-ui}
p{margin:.6em 0 0;font-size:19px}</style><h1>${esc(title)}</h1><main>${cards}</main>`;
}
