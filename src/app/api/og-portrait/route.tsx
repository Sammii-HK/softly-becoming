import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { getColorForText, getFontPairingForText, getLayoutForText, preventOrphanedWords, enhanceParagraphSpacing, capitalizeI } from "@/lib/render/og-style";
import { getOGFonts } from "@/lib/render/fonts";
import React from "react";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawText = (searchParams.get("text") ?? "Softly Becoming").replace(/\\n/g, "\n");

  try {
    // Simplified text processing
    let text = capitalizeI(rawText);
    const colors = getColorForText(rawText);
    const fontPairing = getFontPairingForText(rawText);
    const layout = getLayoutForText(rawText);

    // Split text for highlighting
    const lines = text
      .split('\n')
      .map(line => line.trim())
      // Strip a leading markdown-bullet-style dash so stray "- " prefixes
      // never render as a literal dash on the image.
      .map(line => line.replace(/^[-—–]\s+/, ""))
      .filter(line => line);
    if (lines.length === 0) {
      lines.push("Softly Becoming");
    }

    const fonts = await getOGFonts();

    return new ImageResponse(
      (
        <div style={{
          width: 1080,
          height: 1920,
          background: colors.bg,
          color: colors.text,
          display: "flex",
          alignItems: layout.alignItems,
          justifyContent: layout.justifyContent,
          paddingTop: 160 + Math.round(layout.paddingTop * 1.6),
          paddingBottom: 160 + Math.round(layout.paddingBottom * 1.6),
          paddingLeft: 160,
          paddingRight: 160,
          position: "relative"
        }}>
          <div style={{
            fontFamily: fontPairing.body,
            fontStyle: fontPairing.bodyStyle,
            fontSize: 52,
            lineHeight: 1.4,
            letterSpacing: "-0.005em",
            maxWidth: 600,
            textAlign: layout.textAlign,
            fontWeight: "400",
            display: "flex", // CRITICAL: Required for multiple children
            flexDirection: "column",
            alignItems: layout.textAlign === "center" ? "center" : "flex-start"
          }}>
            {lines.map((line, index) => (
              <div
                key={index}
                style={{
                  marginBottom: index < lines.length - 1 ? "16px" : "0",
                  ...(index === lines.length - 1 ? {
                    fontFamily: fontPairing.accent,
                    fontWeight: fontPairing.accentWeight,
                    fontStyle: fontPairing.accentStyle,
                    color: colors.highlight
                  } : {})
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      ),
      {
        width: 1080,
        height: 1920,
        fonts
      }
    );
  } catch (error) {
    console.error('OG Portrait generation error for text:', rawText, error);
    
    // Fallback for portrait
    return new ImageResponse(
      (
        <div style={{
          width: 1080, 
          height: 1920, 
          background: "#FEFDFF",
          color: "#2A0A3A",
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          padding: 160
        }}>
          <div style={{
            fontFamily: "serif",
            fontSize: 50,
            lineHeight: 1.4,
            textAlign: "left",
            maxWidth: 600
          }}>
            {rawText || "gentle wisdom"}
          </div>
        </div>
      ),
      { 
        width: 1080, 
        height: 1920
      }
    );
  }
}
