import test from "node:test";
import assert from "node:assert/strict";
import { LOGO_THEMES, MARKS, crescentPath, logoSvg, textPath } from "../src/lib/brand/logo";

test("crescent path is one closed shape with two arcs", () => {
  const d = crescentPath([100, 100], 74, [134, 86], 60);
  assert.match(d, /^M [\d.]+ [\d.]+ A 74 74 0 1 0 [\d.]+ [\d.]+ A 60 60 0 0 1 [\d.]+ [\d.]+ Z$/);
});

test("every mark, layout and colour is well formed SVG with no live text", () => {
  for (const k of MARKS) for (const l of ["mark", "horizontal", "stacked"] as const) for (const t of Object.values(LOGO_THEMES)) {
    const svg = logoSvg(k, l, t);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 [\d.]+ [\d.]+"/);
    assert.ok(svg.endsWith("</svg>"));
    assert.ok(!svg.includes("<text"), "text must be outlines so it never depends on a font");
    assert.ok(!/NaN|undefined/.test(svg));
  }
});

test("wordmark outlines have a real width", () => {
  const { d, width } = textPath("Softly", 0, 0, 70);
  assert.ok(d.startsWith("M") && width > 150);
});
