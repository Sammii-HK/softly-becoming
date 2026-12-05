import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LISTINGS } from '@/lib/etsy/listings';
import { forStore } from '@/lib/store/copy';
import { getProduct, getProducts } from '@/lib/store/products';
import BuyButton from '../components/BuyButton';
import ImageCarousel from '../components/ImageCarousel';

export const revalidate = 300;

type Props = { params: Promise<{ packId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { packId } = await params;
  const p = await getProduct(packId);
  if (!p) return { title: 'Not found' };
  return {
    title: `${p.packName}: printable and digital`,
    description: p.description,
    alternates: { canonical: `/shop/${p.packId}` },
    openGraph: { title: p.packName, description: p.description, images: p.images.slice(0, 1), type: 'website' },
  };
}

const List = ({ title, items, numbered = false }: { title: string; items: string[]; numbered?: boolean }) => (
  <section className="mt-8">
    <h2 className="font-serif text-2xl text-[#3d2f5c]">{title}</h2>
    {numbered ? (
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-[#3A3A3A]/90">{items.map((x) => <li key={x}>{x}</li>)}</ol>
    ) : (
      <ul className="mt-3 list-disc space-y-2 pl-5 text-[#3A3A3A]/90">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    )}
  </section>
);

export default async function ProductPage({ params }: Props) {
  const { packId } = await params;
  const [product, all] = await Promise.all([getProduct(packId), getProducts()]);
  if (!product) notFound();
  const listing = LISTINGS.find((l) => `sb-${l.key}` === product.packId);
  const more = all.filter((p) => p.packId !== product.packId).slice(0, 3);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.packName,
    description: product.description,
    image: product.images,
    brand: { '@type': 'Brand', name: 'Softly Becoming' },
    offers: { '@type': 'Offer', priceCurrency: 'GBP', price: (product.prices.personal.amount / 100).toFixed(2), availability: 'https://schema.org/InStock', url: `https://softlybecoming.uk/shop/${product.packId}` },
  };

  return (
    <main className="bg-[#FAF9F7] text-[#3A3A3A]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-6xl px-5 py-10">
        <nav aria-label="Breadcrumb" className="text-sm text-[#3A3A3A]/70">
          <Link href="/shop" className="hover:underline">Shop</Link> <span aria-hidden="true">/</span> {product.packName}
        </nav>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <ImageCarousel images={product.images.length ? product.images : [product.previewImage]} alt={product.packName} />
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-[#6b4fb0]">{product.series.replace(/-/g, ' ')}</div>
            <h1 className="mt-2 font-serif text-4xl text-[#3d2f5c]">{product.packName}</h1>
            <p className="mt-2 text-sm text-[#3A3A3A]/70">{product.totalImages} {product.unit}</p>
            <div className="mt-5 text-3xl font-light text-[#3d2f5c]">{product.prices.personal.formatted}</div>
            <p className="mt-5 leading-relaxed">{product.description}</p>
            <div className="mt-6">
              <BuyButton packId={product.packId} packName={product.packName} priceId={product.prices.personal.priceId} />
              <p className="mt-3 text-center text-xs text-[#3A3A3A]/60">Instant download. Personal use licence included.</p>
            </div>
            {listing && <List title="What is included" items={listing.includes.map(forStore)} />}
          </div>
        </div>
        {listing && (
          <div className="mt-6 grid gap-x-12 md:grid-cols-2">
            <List title="Good to know" items={listing.details.map(forStore)} />
            <List title="How it works" items={listing.howTo.map(forStore)} numbered />
          </div>
        )}
        <p className="mt-10 max-w-3xl text-sm text-[#3A3A3A]/70">These pages are for reflection and journalling. They are not medical or professional advice. Digital items cannot be returned, but if your file does not work, write to hello@softlybecoming.uk and I will put it right.</p>
        {more.length > 0 && (
          <section className="mt-14">
            <h2 className="font-serif text-3xl text-[#3d2f5c]">You might also like</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {more.map((p) => (
                <Link key={p.packId} href={`/shop/${p.packId}`} className="group overflow-hidden rounded-xl border border-[#8f6fd1]/15 bg-white shadow-sm transition hover:shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.previewImage} alt={`Preview of ${p.packName}`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  <div className="p-4"><div className="font-serif text-lg text-[#3d2f5c]">{p.packName}</div><div className="mt-1 text-sm text-[#6b4fb0] group-hover:underline">{p.prices.personal.formatted}</div></div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
