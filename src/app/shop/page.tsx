'use client';

import { useState, useEffect } from 'react';
import ProductCard from './components/ProductCard';

interface ProductPack {
  packId: string;
  packName: string;
  series: string;
  version: string;
  generatedAt: string;
  totalImages: number;
  unit?: string;
  description: string;
  previewImage: string;
  format: string;
  theme?: string;
  prices?: {
    personal: { priceId: string; amount: number; formatted: string };
    commercial?: { priceId: string; amount: number; formatted: string };
    extended?: { priceId: string; amount: number; formatted: string };
  };
}

interface SeriesData {
  seriesName: string;
  packs: ProductPack[];
  lastUpdated: string;
}

interface ShopData {
  series: SeriesData[];
  products: ProductPack[];
  totalProducts: number;
  totalSeries: number;
}

export default function DynamicShopPage() {
  const [shopData, setShopData] = useState<ShopData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string>('all');

  useEffect(() => {
    fetch('/api/shop/products')
      .then(res => res.json())
      .then(data => setShopData(data))
      .catch(err => console.error('Failed to load products:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF9F7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading our beautiful quote collections...</p>
        </div>
      </main>
    );
  }

  if (!shopData || shopData.totalProducts === 0) {
    return (
      <main className="min-h-screen bg-[#FAF9F7] text-[#3A3A3A]">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl font-serif mb-6">Digital Quote Collections</h1>
          <p className="text-xl opacity-80 mb-8">
            No products available yet. Check back soon for beautiful quote collections!
          </p>
          <a href="/" className="bg-[#3A3A3A] text-[#FAF9F7] px-6 py-3 rounded hover:opacity-90">
            Back to Home
          </a>
        </div>
      </main>
    );
  }

  // Filter products by selected series
  const filteredProducts = selectedSeries === 'all' 
    ? shopData.products 
    : shopData.products.filter(p => p.series === selectedSeries);

  // Get unique series for filter tabs
  const availableSeries = ['all', ...Array.from(new Set(shopData.products.map(p => p.series)))];

  return (
    <main className="min-h-screen bg-[#FAF9F7] text-[#3A3A3A]">
      {/* Header */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-16 text-center">
          <h1 className="text-5xl font-serif mb-6">
            Prompts, journals <span className="text-purple-400">and cards</span>
          </h1>
          <p className="text-xl opacity-80 mb-4">
            Printable journals, affirmation cards, prompt packs, digital journals for your tablet, wallpapers and quote graphics, for gentle beginnings
          </p>
          <p className="text-lg opacity-60">
            Instant download. Personal use licence included; commercial licences on quote graphics.
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-wrap gap-2 py-4">
            {availableSeries.map((series) => (
              <button
                key={series}
                onClick={() => setSelectedSeries(series)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedSeries === series
                    ? 'bg-[#3A3A3A] text-[#FAF9F7]'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {series === 'all' ? 'All Products' : series.replace('-', ' ')}
                {series !== 'all' && (
                  <span className="ml-2 text-xs opacity-75">
                    ({shopData.products.filter(p => p.series === series).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        {filteredProducts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.packId} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
              </svg>
            </div>
            <h3 className="text-2xl font-serif mb-4">No products in this series yet</h3>
            <p className="text-gray-600 mb-8">
              Check back soon or browse all products
            </p>
            <button 
              onClick={() => setSelectedSeries('all')}
              className="bg-purple-400 text-white px-6 py-3 rounded-lg hover:bg-purple-500 transition-colors"
            >
              View All Products
            </button>
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-serif text-center mb-12">What You Get</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Phone-Optimised</h3>
              <p className="text-gray-600 text-sm">
                Beautiful phone wallpapers and Instagram formats. Perfect for mobile-first inspiration.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Instant Download</h3>
              <p className="text-gray-600 text-sm">
                Get your files immediately after purchase. No waiting, no delays. Start using them right away.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Flexible Licensing</h3>
              <p className="text-gray-600 text-sm">
                Choose from personal, commercial, or extended licenses. Perfect for any use case.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="bg-purple-50 border-t border-purple-100">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <h2 className="text-3xl font-serif mb-4">Get Free Daily Inspiration</h2>
          <p className="text-xl opacity-80 mb-8">
            Gentle reflections in your inbox every morning, free
          </p>
          <a 
            href="/inbox" 
            className="inline-block bg-purple-400 text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-purple-500 transition-colors"
          >
            Join Free Newsletter
          </a>
        </div>
      </section>
    </main>
  );
}