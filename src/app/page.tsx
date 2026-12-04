import Link from 'next/link';
import FeaturedProducts from './components/FeaturedProducts';
import Logo from './components/Logo';
import SocialLinks from './components/SocialLinks';

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Softly Becoming',
  description: 'Prompts, affirmations, journals and daily reflections for anyone in the middle of becoming.',
  url: 'https://softlybecoming.uk',
  logo: 'https://softlybecoming.uk/icon.svg',
  sameAs: [
    'https://www.instagram.com/softly.becoming.studio/',
    'https://www.threads.com/@softly.becoming.studio',
    'https://bsky.app/profile/softlybecoming.bsky.social',
    'https://uk.pinterest.com/softlybecomingstudio/',
  ],
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: 'hello@softlybecoming.uk' },
};

const WAYS = [
  { title: 'Journalling prompts', text: 'One open question or instruction at a time, with room to write. Rebuilding, self trust and letting go.', note: 'Printable' },
  { title: 'Affirmation cards', text: 'Thirty two short, gentle cards to print, cut out and keep where you will see them.', note: 'Printable' },
  { title: 'Journals for your tablet', text: 'A hyperlinked digital journal for GoodNotes, plus word stickers and calm phone wallpapers.', note: 'Digital' },
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <main className="bg-[#FAF9F7] text-[#3A3A3A]">
        <section className="relative overflow-hidden bg-gradient-to-br from-[#efe8fb] via-[#faf3f8] to-[#e3f3f2]">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
            <div>
              <div className="mb-6 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-[#6b4fb0]"><Logo size={30} /> Softly Becoming</div>
              <h1 className="font-serif text-5xl leading-[1.08] text-[#3d2f5c] md:text-6xl">Reflection for anyone in the middle of becoming</h1>
              <p className="mt-6 max-w-xl text-lg text-[#3A3A3A]/80">Prompts, affirmations and journals for gentle beginnings. Print them, fill them in on a tablet, or keep them on your phone.</p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link href="/shop" className="rounded-lg bg-[#3d2f5c] px-7 py-4 font-medium text-white transition hover:opacity-90">Browse the shop</Link>
                <Link href="/inbox" className="rounded-lg border border-[#3d2f5c]/30 bg-white/70 px-7 py-4 font-medium text-[#3d2f5c] transition hover:bg-white">Get the free daily note</Link>
              </div>
              <SocialLinks className="mt-10" />
            </div>
            <div className="mx-auto w-full max-w-md">
              <FeaturedProducts limit={2} empty={<div className="flex justify-center"><Logo size={260} /></div>} />
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="font-serif text-4xl text-[#3d2f5c]">Start somewhere gentle</h2>
            <p className="mt-3 max-w-2xl text-[#3A3A3A]/80">Small, kind things to do with a pen, a page or a phone. Use one a day or one a month.</p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {WAYS.map((w) => (
                <Link key={w.title} href="/shop" className="rounded-2xl border border-[#8f6fd1]/15 bg-white p-7 shadow-sm transition hover:shadow-md">
                  <div className="text-xs uppercase tracking-widest text-[#6b4fb0]">{w.note}</div>
                  <h3 className="mt-3 font-serif text-2xl text-[#3d2f5c]">{w.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#3A3A3A]/80">{w.text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <FeaturedProducts limit={4} heading="New in the shop" />

        <section className="py-20">
          <div className="mx-auto max-w-3xl px-5 text-center">
            <h2 className="font-serif text-4xl text-[#3d2f5c]">A gentle note each morning</h2>
            <p className="mx-auto mt-4 max-w-xl text-[#3A3A3A]/80">One short reflection in your inbox. Free, and one click to unsubscribe.</p>
            <Link href="/inbox" className="mt-8 inline-block rounded-lg bg-[#3d2f5c] px-8 py-4 font-medium text-white transition hover:opacity-90">Join the daily note</Link>
          </div>
        </section>
      </main>
    </>
  );
}
