'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import api from '@/lib/api';
import WishlistButton from './WishlistButton';

const TABS = [
  { key: 'trending', label: '🔥 Trending' },
  { key: 'toprated', label: '⭐ Top Rated' },
  { key: 'newest', label: '🆕 New Arrivals' },
  { key: 'cheapest', label: '💰 Best Value' },
];

const SORT_MAP: Record<string, string> = {
  trending: 'views',
  toprated: 'rating',
  newest: 'newest',
  cheapest: 'price_asc',
};

export default function TrendingDealsSection() {
  const [activeTab, setActiveTab] = useState('trending');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getProducts({ sort: SORT_MAP[activeTab], limit: 6 })
      .then((d: any) => setProducts(d.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [activeTab]);

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="section-title">Trending Deals</h2>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-0.5">Updated every hour from all major stores</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.key
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-200 dark:shadow-orange-900/30'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton rounded-2xl h-52" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 text-gray-400 dark:text-slate-500">
          <p className="text-4xl mb-3">📦</p>
          <p>No products yet. Add some via the admin panel.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {products.map(product => {
            const lowestAffiliate = product.affiliates?.find(a => a.price === product.lowestPrice);
            const discount = product.affiliates?.[0]?.discount || 0;

            return (
              <div key={product.id} className="relative bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-lg transition-all group overflow-hidden">
                <div className="absolute top-2 right-2 z-10">
                  <WishlistButton productId={product.id} productName={product.name} size="sm" />
                </div>
                {discount > 0 && (
                  <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded-full">
                    -{discount}%
                  </div>
                )}
                <Link href={`/product/${product.slug}`} className="block p-3">
                  <div className="aspect-square bg-gray-50 dark:bg-slate-700 rounded-xl mb-3 flex items-center justify-center text-4xl overflow-hidden">
                    {product.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.images[0]} alt={product.name} className="w-full h-full object-contain p-2" />
                    ) : '📦'}
                  </div>
                  <p className="text-xs font-semibold text-gray-700 dark:text-slate-200 line-clamp-2 leading-tight mb-2 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                    {product.name}
                  </p>
                  {product.lowestPrice > 0 && (
                    <p className="text-sm font-black text-green-600 dark:text-green-400">
                      ₹{product.lowestPrice.toLocaleString('en-IN')}
                    </p>
                  )}
                  {lowestAffiliate && (
                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 capitalize">{lowestAffiliate.platform}</p>
                  )}
                </Link>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 text-center">
        <Link href="/deals" className="inline-flex items-center gap-2 text-orange-600 dark:text-orange-400 font-semibold hover:text-orange-700 dark:hover:text-orange-300 text-sm border border-orange-200 dark:border-orange-700 rounded-xl px-5 py-2.5 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all">
          View All Trending Deals →
        </Link>
      </div>
    </section>
  );
}
