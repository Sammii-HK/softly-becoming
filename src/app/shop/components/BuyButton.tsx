'use client';

import { useState } from 'react';

/** One checkout button for the shop card and the product page. Personal use licence only. */
export default function BuyButton({ packId, packName, priceId, label = 'get it now', className = '' }: { packId: string; packName: string; priceId: string; label?: string; className?: string }) {
  const [loading, setLoading] = useState(false);
  const buy = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/checkout/product-tier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: packId, priceId, productName: `${packName} (personal licence)`, tier: 'personal' }),
      });
      const data = await response.json();
      if (data.url) window.location.href = data.url;
      else throw new Error('No checkout URL returned');
    } catch (error) {
      console.error('Purchase failed:', error);
      alert('Sorry, something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <button onClick={buy} disabled={loading || !priceId} className={`w-full rounded-lg bg-gray-900 px-4 py-4 font-medium text-white transition-all hover:bg-gray-800 disabled:opacity-50 ${className}`}>
      {loading ? 'processing...' : label}
    </button>
  );
}
