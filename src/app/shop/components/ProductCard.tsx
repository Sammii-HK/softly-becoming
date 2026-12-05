'use client';

import Link from 'next/link';
import BuyButton from './BuyButton';

interface ProductPack {
  packId: string;
  packName: string;
  series: string;
  description: string;
  totalImages: number;
  unit?: string;
  previewImage: string;
  format: string;
  images?: string[];
  prices?: { personal: { priceId: string; amount: number; formatted: string } };
}

interface ProductCardProps {
  product: ProductPack;
}

export default function ProductCard({ product }: ProductCardProps) {
  const price = product.prices?.personal ?? { priceId: '', amount: 399, formatted: '£3.99' };
  const href = `/shop/${product.packId}`;
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden transition hover:shadow-md">
      <Link href={href} className="block" aria-label={`See ${product.packName}`}>
        <div className="aspect-[4/3] bg-gray-50 relative overflow-hidden">
          <img
            src={product.previewImage}
            alt={`Preview of ${product.packName}`}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = `/api/og?text=${encodeURIComponent(product.packName)}`;
            }}
          />
          <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-sm font-medium">
            {product.totalImages} {product.unit || 'images'}
          </div>
          <div className="absolute top-4 left-4 bg-black/70 text-white px-2 py-1 rounded text-xs">
            {product.series.replace(/-/g, ' ')}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{product.images.length} images</div>
          )}
        </div>
      </Link>

      <div className="p-6">
        <h3 className="text-xl font-serif mb-2"><Link href={href} className="hover:underline">{product.packName}</Link></h3>
        <p className="text-gray-600 mb-4 text-sm">{product.description}</p>
        <div className="flex items-baseline justify-between mb-6">
          <div className="text-2xl font-light">{price.formatted}</div>
          <Link href={href} className="text-sm text-[#6b4fb0] hover:underline">see inside</Link>
        </div>
        <BuyButton packId={product.packId} packName={product.packName} priceId={price.priceId} />
        <div className="text-xs text-gray-500 mt-3 text-center">instant download. personal use licence included.</div>
      </div>
    </div>
  );
}
