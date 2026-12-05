// The RSS for one board: the newest released pins, newest first, each with its card image, tagged link and release date.
import type { PinBoardConfig } from "./boards";
import { SITE } from "./boards";
import { feedPins, pinImageUrl, pinLink, type Pin } from "./pins";

export const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const PIN_WIDTH = 1000;
export const PIN_HEIGHT = 1500;

function item(pin: Pin): string {
  const image = escapeXml(pinImageUrl(pin));
  return `
    <item>
      <title>${escapeXml(pin.title)}</title>
      <link>${escapeXml(pinLink(pin))}</link>
      <guid isPermaLink="false">${escapeXml(`softly-${pin.id}`)}</guid>
      <description>${escapeXml(pin.description)}</description>
      <pubDate>${new Date(pin.releaseMs).toUTCString()}</pubDate>
      <enclosure url="${image}" type="image/png" length="0" />
      <media:content url="${image}" medium="image" type="image/png" width="${PIN_WIDTH}" height="${PIN_HEIGHT}" />
    </item>`;
}

export function renderFeed(board: PinBoardConfig, nowMs: number): string {
  const pins = feedPins(board, nowMs);
  const feedUrl = `${SITE}/pinterest/${board.slug}.xml`;
  // The build date is the newest pin's release, not the request time, so the same moment always gives the same bytes.
  const built = new Date(pins.length ? pins[0].releaseMs : nowMs).toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(board.feedTitle)}</title>
    <link>${SITE}/shop</link>
    <description>${escapeXml(board.feedDescription)}</description>
    <language>en-gb</language>
    <lastBuildDate>${built}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />${pins.map(item).join("")}
  </channel>
</rss>
`;
}
