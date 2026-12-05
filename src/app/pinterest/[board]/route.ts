import { getBoard, BOARD_SLUGS } from "@/lib/pinterest/boards";
import { renderFeed } from "@/lib/pinterest/feed";
import { runway } from "@/lib/pinterest/pins";

// Pinterest RSS for Softly Becoming: /pinterest/{board}.xml, one feed per board (Pinterest auto-publish connects one feed to one board).
// Each board releases its pins on a fixed daily schedule (lib/pinterest/pins.ts); nothing is generated here at request time.
export const revalidate = 3600;

export async function generateStaticParams() {
  return BOARD_SLUGS.map((slug) => ({ board: `${slug}.xml` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ board: string }> }): Promise<Response> {
  const { board: param } = await params;
  const board = param.endsWith(".xml") ? getBoard(param.slice(0, -4)) : null;
  if (!board) return new Response("Feed not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const now = Date.now();
  const left = board.kind === "moon" ? null : runway(board, now).left;
  return new Response(renderFeed(board, now), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      ...(left === null ? {} : { "X-Pins-Still-To-Release": String(left) }),
    },
  });
}
