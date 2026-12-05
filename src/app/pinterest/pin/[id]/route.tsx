import { ImageResponse } from "@vercel/og";
import { getOGFonts } from "@/lib/render/fonts";
import { PIN_SIZE, pinCard } from "@/lib/pinterest/card";
import { pinById } from "@/lib/pinterest/pins";

// The card image for one pin: /pinterest/pin/{pin id}.png. The id picks a pin from the committed bank, the product listings or the
// moon ephemeris: it can never be made to print arbitrary text, and the image lives outside /api so robots.txt does not block Pinterest.
export const runtime = "edge";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id: param } = await params;
  const pin = param.endsWith(".png") ? pinById(decodeURIComponent(param.slice(0, -4))) : null;
  if (!pin) return new Response("Pin not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const image = new ImageResponse(pinCard(pin), { ...PIN_SIZE, fonts: await getOGFonts() });
  image.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400");
  return image;
}
