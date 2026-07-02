import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import {
  textStyle,
  getColorForText,
  getLayoutForText,
  getHighlightStyle,
  getFontPairingForText,
  preventOrphanedWords,
  enhanceParagraphSpacing,
  capitalizeI
} from "@/lib/render/og-style";
import { getOGFonts } from "@/lib/render/fonts";
import React from "react";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawText = searchParams.get("text") ?? "Softly Becoming";
  const showBranding = searchParams.get("branding") === "true";

  try {
    // Ultra-simple, bulletproof approach
    const colors = getColorForText(rawText);
    const fontPairing = getFontPairingForText(rawText);
    const layout = getLayoutForText(rawText);
    const sanitized = rawText
      .replace(/[^\w\s\n.,'!?-]/g, " ")
      .trim();
    const withCaps = capitalizeI(sanitized);
    const withOrphans = preventOrphanedWords(withCaps);
    const spacedText = enhanceParagraphSpacing(withOrphans);
    const lines = spacedText
      .split('\n')
      .map(line => line.trim())
      // Strip a leading markdown-bullet-style dash so stray "- " prefixes
      // (from LLM output or manual text= params) never render as a literal
      // dash on the image.
      .map(line => line.replace(/^[-—–]\s+/, ""))
      .filter(Boolean);

    if (lines.length === 0) {
      lines.push("gentle wisdom");
    }

    const highlightStyle = getHighlightStyle(colors, spacedText);
    const fonts = await getOGFonts();

    return new ImageResponse(
      (
        <div
          style={{
            width: 1080,
            height: 1080,
            display: "flex",
            alignItems: layout.alignItems,
            justifyContent: layout.justifyContent,
            paddingTop: 120 + layout.paddingTop,
            paddingBottom: 120 + layout.paddingBottom,
            paddingLeft: 120,
            paddingRight: 120,
            background: colors.bg,
            color: colors.text,
            position: "relative"
          }}
        >
          <div
            style={{
              ...textStyle,
              fontFamily: fontPairing.body,
              fontStyle: fontPairing.bodyStyle,
              textAlign: layout.textAlign,
              maxWidth: 600,
              fontWeight: "400",
              display: "flex", // CRITICAL: Required for multiple children
              flexDirection: "column",
              alignItems: layout.textAlign === "center" ? "center" : "flex-start",
              whiteSpace: "pre-wrap",
              hyphens: "none",
              wordBreak: "break-word"
            }}
          >
            {lines.map((line, index) => (
              <div
                key={index}
                style={{
                  marginBottom: index < lines.length - 1 ? "16px" : "0",
                  ...(index === lines.length - 1 ? {
                    fontFamily: fontPairing.accent,
                    fontWeight: fontPairing.accentWeight,
                    fontStyle: fontPairing.accentStyle,
                    color: colors.highlight,
                    ...highlightStyle
                  } : {})
                }}
              >
                {line}
              </div>
            ))}
          </div>

          {/* Branding */}
          {showBranding && (
            <div style={{
              position: "absolute",
              bottom: 40,
              right: 40,
              fontSize: 16,
              opacity: 0.3,
              fontFamily: fontPairing.body
            }}>
              softly becoming
            </div>
          )}
        </div>
      ),
      {
        width: 1080,
        height: 1080,
        fonts
      }
    );
  } catch (error) {
    console.error('OG fallback for:', rawText, error);
    
    // Ultimate fallback - guaranteed to work
    return new ImageResponse(
      (
        <div 
          style={{
            width: 1080,
            height: 1080,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#FEFDFF",
            color: "#2A0A3A",
            padding: 120
          }}
        >
          <div
            style={{
              fontFamily: "serif",
              fontSize: 48,
              textAlign: "left",
              maxWidth: 600
            }}
          >
            gentle wisdom
          </div>
        </div>
      ),
      { width: 1080, height: 1080 }
    );
  }
}
