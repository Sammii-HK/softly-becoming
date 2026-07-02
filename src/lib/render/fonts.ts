// Font loading for Vercel OG's ImageResponse.
//
// @vercel/og runs on the edge runtime, which has no filesystem access at
// request time — but it CAN bundle local files at build time via
// `fetch(new URL("./relative/path", import.meta.url))`. That's the pattern
// used below, mirroring Vercel's own documented approach.
//
// Fonts are static (non-variable) TTF instances downloaded from Google
// Fonts' CDN (fonts.gstatic.com), both free under the SIL Open Font
// Licence 1.1 (commercial use permitted, no attribution required):
//   - EB Garamond (serif) — regular + italic
//   - Manrope (sans-serif) — regular + bold
//
// IMPORTANT: variable-weight TTFs (the ones google/fonts ships by default
// now) crash Satori's font parser on the `fvar` table
// ("Cannot read properties of undefined (reading '256')"), so these must
// stay static single-weight instances. Do not swap them for the
// `[wght]` variable versions.

export type OGFontName = "EB Garamond" | "Manrope";

type LoadedFont = {
  name: OGFontName;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: "normal" | "italic";
};

let cachedFonts: LoadedFont[] | null = null;

export async function getOGFonts(): Promise<LoadedFont[]> {
  if (cachedFonts) return cachedFonts;

  const [ebGaramondRegular, ebGaramondItalic, manropeRegular, manropeBold] = await Promise.all([
    fetch(new URL("./fonts/EBGaramond-Regular.ttf", import.meta.url)).then(r => r.arrayBuffer()),
    fetch(new URL("./fonts/EBGaramond-Italic.ttf", import.meta.url)).then(r => r.arrayBuffer()),
    fetch(new URL("./fonts/Manrope-Regular.ttf", import.meta.url)).then(r => r.arrayBuffer()),
    fetch(new URL("./fonts/Manrope-Bold.ttf", import.meta.url)).then(r => r.arrayBuffer()),
  ]);

  cachedFonts = [
    { name: "EB Garamond", data: ebGaramondRegular, weight: 400, style: "normal" },
    { name: "EB Garamond", data: ebGaramondItalic, weight: 400, style: "italic" },
    { name: "Manrope", data: manropeRegular, weight: 400, style: "normal" },
    { name: "Manrope", data: manropeBold, weight: 700, style: "normal" },
  ];

  return cachedFonts;
}
