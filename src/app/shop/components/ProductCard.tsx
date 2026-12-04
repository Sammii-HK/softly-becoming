'use client';

import { useState } from 'react';

interface ProductPack {
  packId: string;
  packName: string;
  series: string;
  description: string;
  totalImages: number;
  unit?: string;
  previewImage: string;
  format: string;
  prices?: { personal: { priceId: string; amount: number; formatted: string } };
}

interface ProductCardProps {
  product: ProductPack;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [loading, setLoading] = useState(false);
  const price = product.prices?.personal ?? { priceId: '', amount: 399, formatted: '£3.99' };

  const handlePurchase = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/checkout/product-tier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.packId,
          priceId: price.priceId,
          productName: `${product.packName} (personal licence)`,
          tier: 'personal',
        })
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Purchase failed:', error);
      alert('Sorry, something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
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
      </div>

      <div className="p-6">
        <h3 className="text-xl font-serif mb-2">{product.packName}</h3>
        <p className="text-gray-600 mb-4 text-sm">{product.description}</p>

        <div className="flex items-baseline justify-between mb-6">
          <div className="text-2xl font-light">{price.formatted}</div>
          <div className="text-xs text-gray-600">personal use licence included</div>
        </div>

        <button
          onClick={handlePurchase}
          disabled={loading}
          className="w-full bg-gray-900 text-white py-4 px-4 rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 transition-all"
        >
          {loading ? 'processing...' : 'get it now'}
        </button>

        <div className="text-xs text-gray-500 mt-3 text-center">
          instant download. for your own use.
        </div>
      </div>
    </div>
  );
}
