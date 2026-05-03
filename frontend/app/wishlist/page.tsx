'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Product } from '@/types';
import ProductCard from '@/components/ui/ProductCard';

export default function WishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    const ids: string[] = JSON.parse(localStorage.getItem('bdk-wishlist') || '[]');
    if (ids.length === 0) { setProducts([]); setLoading(false); return; }
    try {
      const data = await api.getProductsByIds(ids);
      setProducts(data.data || []);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    loadWishlist();
    window.addEventListener('wishlist-change', loadWishlist);
    return () => window.removeEventListener('wishlist-change', loadWishlist);
  }, []);

  const clearAll = () => {
    localStorage.setItem('bdk-wishlist', '[]');
    setProducts([]);
    window.dispatchEvent(new CustomEvent('wishlist-change', { detail: [] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-slate-100">❤️ My Wishlist</h1>
          <p className="text-gray-500 dark:text-slate-500 mt-1">{products.length} saved {products.length === 1 ? 'item' : 'items'}</p>
        </div>
        {products.length > 0 && (
          <button onClick={clearAll} className="text-sm text-red-500 hover:text-red-700 font-medium border border-red-200 px-4 py-2 rounded-xl hover:bg-red-50 transition-colors">
            Clear All
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border h-64 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-7xl mb-6">🤍</p>
          <h2 className="text-2xl font-bold text-gray-700 dark:text-slate-300 mb-3">Your wishlist is empty</h2>
          <p className="text-gray-400 dark:text-slate-600 mb-8">Save products you love and compare them later.</p>
          <Link href="/search" className="bg-orange-500 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-orange-600 transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="mt-8 bg-orange-50 border border-orange-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-slate-100">Price drop alerts</h3>
              <p className="text-sm text-gray-500 dark:text-slate-500">Get notified when any wishlist item drops in price.</p>
            </div>
            <Link href="/price-alert" className="bg-orange-500 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-orange-600 transition-colors whitespace-nowrap">
              Set Price Alert →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
