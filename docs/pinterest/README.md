# Pinterest RSS auto-publish for Softly Becoming

Same single path as Lunary (lunary.app/pinterest): Pinterest reads our RSS and makes the pins itself. There is no second pin lane,
no new job and no LaunchAgent. Nothing here posts or connects anything; it only serves feeds once deployed.

## What is served

| Feed | Board to create in Pinterest | What each pin is | Pace |
|---|---|---|---|
| `/pinterest/affirmations.xml` | Gentle Affirmations | An affirmation card (a preview of the Gentle Affirmation Deck) | 1 a day |
| `/pinterest/journal-prompts.xml` | Journal Prompts for Starting Again | A journalling prompt or reflection question (some are previews of the three prompt packs) | 1 a day |
| `/pinterest/quotes.xml` | Gentle Quotes | A quote card | 1 a day |
| `/pinterest/printables.xml` | Printable Journals and Planners | A product pin from the shop's own listing text (what it is, what is inside, how it works) | 1 a day |
| `/pinterest/moon-journal.xml` | Moon Phase Journal | A dated New or Full Moon pin, released 16 days before the moon | one per moon |

Host is `https://www.softlybecoming.uk` (the apex redirects to www). Every item has a title, short description, a 1000x1500 plain card
(cream, lavender, blush, mist, plum or periwinkle; three layouts; the sparkles moon mark and "softly becoming" small at the bottom), a link to
the product page or `/shop` tagged `utm_source=pinterest&utm_medium=rss&utm_campaign=<board>`, and a release date.

Cards are served from `/pinterest/pin/<pin id>.png` (outside `/api`, which robots.txt blocks). The id picks a pin from the committed bank,
the product listings or the ephemeris, so the route cannot be made to print arbitrary text.

## Rules it keeps

- Lines are the existing corpus (hand and Haiku written, source label kept). Nothing is written at request time and no local model is involved.
- House rules from `src/lib/content/rules.ts` and the near-duplicate rule from `dedupe.ts` (28 day window, same opening, four words in a row) are
  applied when the bank is built and checked again by `tests/pinterest.test.ts` for every pin. Close calls are held in `data/pinterest/bank.json`, not lost.
- Moon date, UK time and sign come only from `astronomy-engine` (`src/lib/journal/moon.ts`). Tested against the ephemeris, winter and summer time.
- The paid products are only previewed: at most 8 deck cards and 6 prompts per pack are pinned (the free starter sampler shows the same amounts),
  because the deck and the packs are the whole corpus.
- No hashtags, no dashes, UK spelling, no Etsy, no Lunary, no other brand.
- The feed shows only the 3 newest released pins per board, so connecting never dumps a backlog.

## Runway (read this: the line bank is finite)

Read with `pnpm tsx scripts/pinterest-preview.ts --at <date>` (also writes sample XML with `--write`). At 12 Dec 2026:

- affirmations: 8 pins in all, runs out on 12 Dec (the other 24 affirmations are the paid deck)
- quotes: 18 pins, runs out on 22 Dec
- printables: 23 pins, runs out on 27 Dec
- journal-prompts: 54 pins, runs out on 27 Jan 2027
- moon-journal: every New and Full Moon from 9 Dec 2026 to 27 Dec 2027

A board that runs out goes quiet; it never repeats a line inside 28 days and never pads. To refill: write more lines with the content engine,
then `pnpm tsx scripts/build-pinterest-bank.ts --content <corpus dir>`, commit and deploy with the next batch (a deploy costs a Vercel build).

## Finish it in Pinterest (about 10 minutes, after the code is deployed)

The feeds do not exist on the live site until this branch is merged and deployed. Check first: open
`https://www.softlybecoming.uk/pinterest/quotes.xml` and see XML, not a 404.

Is softlybecoming.uk claimed? Yes. Pinterest > Settings > Link to Pinterest lists "softlybecoming.uk" under Websites (checked 5 Dec 2026).
The DNS record `pinterest-site-verification=...` is on `www.softlybecoming.uk`. If Pinterest later says it cannot use a feed link because of
the host, claim `www.softlybecoming.uk` there too.

1. Create the five boards (name them as in the table above) if they do not exist. Make them public.
2. Open https://uk.pinterest.com/settings/bulk-create-pins/ (logged in as Softly Becoming).
3. Under Auto-publish, choose Connect RSS feed.
4. Paste one feed URL, pick its board, save. Do this five times:
   - https://www.softlybecoming.uk/pinterest/affirmations.xml
   - https://www.softlybecoming.uk/pinterest/journal-prompts.xml
   - https://www.softlybecoming.uk/pinterest/quotes.xml
   - https://www.softlybecoming.uk/pinterest/printables.xml
   - https://www.softlybecoming.uk/pinterest/moon-journal.xml
5. If Pinterest shows a validation error, copy it exactly; the usual causes are an unclaimed host (see above) or a feed that is empty (never, from 6 Dec).
6. Within a day, check that the first pins appear on each board with the right card, title and link, and that the link opens the product page.
7. After a week, read Pinterest analytics by board (outbound clicks, saves). Keep boards that get clicks; drop the others.
