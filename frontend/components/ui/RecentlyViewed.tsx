'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface ViewedProduct {
  id: string;
  slug: string;
  name: string;
  image?: string;
  lowestPrice: number;
  category: string;
  viewedAt: number;
}

const KEY = 'recently_viewed';
const MAX = 8;

export function trackRecentlyViewed(product: { id: string; slug: string; name: string; images?: string[]; lowestPrice: number; category: string }) {
  if (typeof window === 'undefined') return;
  const list: ViewedProduct[] = JSON.parse(localStorage.getItem(KEY) || '[]');
  const filtered = list.filter(p => p.id !== product.id);
  const entry: ViewedProduct = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: product.images?.[0],
    lowestPrice: product.lowestPrice,
    category: product.category,
    viewedAt: Date.now(),
  };
  const updated = [entry, ...filtered].slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(updated));
}

export default function RecentlyViewed({ exclude }: { exclude?: string }) {
  const [items, setItems] = useState<ViewedProduct[]>([]);

  useEffect(() => {
    const list: ViewedProduct[] = JSON.parse(localStorage.getItem(KEY) || '[]');
    setItems(list.filter(p => p.id !== exclude));
  }, [exclude]);

  if (items.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-black text-gray-900 dark:text-slate-100">🕐 Recently Viewed</h2>
        <button
          onClick={() => { localStorage.removeItem(KEY); setItems([]); }}
          className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600"
        >
          Clear history
        </button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {items.map(p => (
          <Link
            key={p.id}
            href={`/product/${p.slug}`}
            className="flex-shrink-0 w-40 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-3 hover:border-orange-300 hover:shadow-md transition-all group"
          >
            <div className="aspect-square bg-gray-50 dark:bg-slate-700 rounded-xl mb-2 flex items-center justify-center text-4xl overflow-hidden">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt={p.name} className="w-full h-full object-contain p-2" />
              ) : '📦'}
            </div>
            <p className="text-xs font-semibold text-gray-700 dark:text-slate-300 line-clamp-2 leading-tight mb-1 group-hover:text-orange-600">{p.name}</p>
            {p.lowestPrice > 0 && (
              <p className="text-sm font-black text-green-600">₹{p.lowestPrice.toLocaleString('en-IN')}</p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
