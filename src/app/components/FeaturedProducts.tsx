'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface Product { packId: string; packName: string; description: string; previewImage: string; totalImages: number; unit?: string; prices: { personal: { formatted: string } } }

/** A few products straight from the shop, so the home page never shows something that is not for sale. */
export default function FeaturedProducts({ limit = 4, heading, empty }: { limit?: number; heading?: string; empty?: React.ReactNode }) {
  const [items, setItems] = useState<Product[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/shop/products')
      .then((r) => r.json())
      .then((d) => { if (live) setItems((d.products ?? []).slice(0, limit)); })
      .catch(() => { if (live) setItems([]); });
    return () => { live = false; };
  }, [limit]);

  if (items && items.length === 0) return <>{empty ?? null}</>;
  const grid = (
    <div className={`grid gap-6 ${limit <= 2 ? 'grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
      {(items ?? Array.from({ length: limit })).map((p, i) => p ? (
        <Link key={(p as Product).packId} href={`/shop/${(p as Product).packId}`} className="group overflow-hidden rounded-xl border border-[#8f6fd1]/15 bg-white shadow-sm transition hover:shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={(p as Product).previewImage} alt={`Preview of ${(p as Product).packName}`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
          <div className="p-4">
            <div className="font-serif text-lg text-[#3d2f5c]">{(p as Product).packName}</div>
            <div className="mt-1 text-xs text-[#3A3A3A]/70">{(p as Product).totalImages} {(p as Product).unit || 'images'}</div>
            <div className="mt-3 text-sm font-medium text-[#6b4fb0] group-hover:underline">{(p as Product).prices.personal.formatted}</div>
          </div>
        </Link>
      ) : <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-[#efe8fb]" />)}
    </div>
  );
  if (!heading) return grid;
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-4xl text-[#3d2f5c]">{heading}</h2>
          <Link href="/shop" className="text-[#6b4fb0] hover:underline">See everything</Link>
        </div>
        <div className="mt-10">{grid}</div>
      </div>
    </section>
  );
}
