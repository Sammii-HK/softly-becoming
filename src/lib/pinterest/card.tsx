// The pin image: a plain card (no icons, no pictures), calm colours, the sparkles moon mark and the wordmark small at the bottom.
// Colour and layout rotate with the pin's position on its board, so two pins side by side never match. Built for @vercel/og (Satori):
// every element with more than one child is display:flex.
import React from "react";
import { LOGO_THEMES, markDataUri, type LogoTheme } from "../brand/mark";
import { PIN_BOARDS } from "./boards";
import type { Pin } from "./pins";

export const PIN_SIZE = { width: 1000, height: 1500 };

interface Palette { bg: string; ink: string; accent: string; mark: LogoTheme }
const cream = LOGO_THEMES.cream, lavender = LOGO_THEMES.lavender, plum = LOGO_THEMES.plum;
export const PALETTES: Palette[] = [
  { bg: cream.bg, ink: cream.ink, accent: cream.accent, mark: cream },
  { bg: lavender.bg, ink: lavender.ink, accent: lavender.accent, mark: lavender },
  { bg: "#f9e6ee", ink: "#4a2a4a", accent: "#b4558a", mark: { bg: "#f9e6ee", ink: "#4a2a4a", accent: "#b4558a", moon: "#ffffff", blush: "#f2a6c3" } },
  { bg: "#e6eef8", ink: "#26385c", accent: "#4f6fb0", mark: { bg: "#e6eef8", ink: "#26385c", accent: "#4f6fb0", moon: "#ffffff", blush: "#f2a6c3" } },
  { bg: plum.bg, ink: plum.ink, accent: plum.accent, mark: plum },
  { bg: "#e4e6fb", ink: "#2e2f66", accent: "#6a6fd0", mark: { bg: "#e4e6fb", ink: "#2e2f66", accent: "#6a6fd0", moon: "#ffffff", blush: "#f2a6c3" } },
];
export const LAYOUTS = ["centre", "low-left", "framed"] as const;

/** Palette and layout for the nth pin of a board: the board shifts the start so boards side by side differ too. */
export function styleFor(board: string, n: number): { palette: Palette; layout: (typeof LAYOUTS)[number] } {
  const shift = Math.max(0, PIN_BOARDS.findIndex((b) => b.slug === board)) * 2;
  return { palette: PALETTES[(n + shift) % PALETTES.length], layout: LAYOUTS[(n + Math.floor(shift / 2)) % LAYOUTS.length] };
}

/** Type size by how much text there is, so a short line is big and a long one still fits. */
export function headSize(head: string[], kind: Pin["kind"]): number {
  const chars = head.join(" ").length;
  if (kind === "moon") return 124;
  if (kind === "product") return chars > 28 ? 84 : 100;
  return chars <= 40 ? 96 : chars <= 80 ? 82 : 68;
}

export function pinCard(pin: Pin): React.ReactElement {
  const { palette: p, layout } = styleFor(pin.board, pin.n);
  const size = headSize(pin.head, pin.kind);
  const left = layout === "low-left";
  const align = left ? "flex-start" : "center";
  const text = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align, textAlign: left ? "left" : "center", color: p.ink, maxWidth: 800 }}>
      {left && <div style={{ display: "flex", width: 120, height: 5, background: p.accent, marginBottom: 56 }} />}
      {pin.head.map((line, i) => (
        <div key={i} style={{ display: "flex", fontFamily: "EB Garamond", fontSize: size, lineHeight: 1.18, fontStyle: i > 0 && pin.head.length > 1 ? "italic" : "normal", color: i > 0 && pin.head.length > 1 ? p.accent : p.ink, marginBottom: i < pin.head.length - 1 ? 10 : 0 }}>
          {line}
        </div>
      ))}
      {pin.sub.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: align, marginTop: 56 }}>
          {pin.sub.map((line, i) => (
            <div key={i} style={{ display: "flex", fontFamily: "Manrope", fontSize: pin.kind === "moon" ? 44 : 34, lineHeight: 1.45, marginBottom: 14, opacity: 0.85 }}>
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
  return (
    <div style={{ width: PIN_SIZE.width, height: PIN_SIZE.height, display: "flex", flexDirection: "column", background: p.bg, position: "relative", padding: "110px 100px 90px" }}>
      {layout === "framed" && <div style={{ position: "absolute", top: 44, left: 44, right: 44, bottom: 44, border: `3px solid ${p.accent}`, display: "flex" }} />}
      <div style={{ display: "flex", flexGrow: 1, flexDirection: "column", alignItems: align, justifyContent: left ? "flex-end" : "center", paddingBottom: left ? 150 : 0 }}>{text}</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: align, color: p.ink }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={markDataUri(p.mark)} width={72} height={72} alt="" />
        <div style={{ display: "flex", marginLeft: 20, fontFamily: "Manrope", fontSize: 30, letterSpacing: 3, opacity: 0.75 }}>softly becoming</div>
      </div>
    </div>
  );
}
