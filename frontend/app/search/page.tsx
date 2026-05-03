'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ProductCard from '@/components/ui/ProductCard';
import { Product, PaginatedResponse } from '@/types';
import api from '@/lib/api';

const SORT_OPTIONS = [
  { value: '', label: 'Relevance' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Best Rated' },
  { value: 'newest', label: 'Newest First' },
];

const PRICE_PRESETS = [
  { label: 'Under ₹10K', max: '10000' },
  { label: 'Under ₹25K', max: '25000' },
  { label: 'Under ₹50K', max: '50000' },
  { label: 'Under ₹1L', max: '100000' },
];

const RATING_OPTIONS = [
  { value: '', label: 'All Ratings' },
  { value: '4', label: '⭐ 4+ Stars' },
  { value: '3.5', label: '⭐ 3.5+ Stars' },
  { value: '3', label: '⭐ 3+ Stars' },
];

const CATEGORIES = [
  { slug: 'mobiles', label: '📱 Mobiles' },
  { slug: 'laptops', label: '💻 Laptops' },
  { slug: 'headphones', label: '🎧 Audio' },
  { slug: 'smart-tvs', label: '📺 Smart TVs' },
  { slug: 'wearables', label: '⌚ Wearables' },
  { slug: 'cameras', label: '📷 Cameras' },
  { slug: 'tablets', label: '📲 Tablets' },
  { slug: 'gaming', label: '🎮 Gaming' },
  { slug: 'fashion', label: '👗 Fashion' },
  { slug: 'speakers', label: '🔊 Speakers' },
];

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [results, setResults] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const brand = searchParams.get('brand') || '';
  const minRating = searchParams.get('minRating') || '';
  const page = parseInt(searchParams.get('page') || '1');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 24 };
      if (q) params.q = q;
      if (sort) params.sort = sort;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (brand) params.brand = brand;
      if (minRating) params.minRating = minRating;

      const data: PaginatedResponse<Product> = await (q ? api.searchProducts(params) : api.getProducts(params));
      setResults(data.data || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 0);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [q, sort, minPrice, maxPrice, brand, minRating, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    value ? params.set(key, value) : params.delete(key);
    params.delete('page');
    router.push(`/search?${params.toString()}`);
  };

  const setPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(p));
    router.push(`/search?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleCompare = (id: string) => {
    setCompareIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const hasFilters = !!(sort || minPrice || maxPrice || brand || minRating);
  const inputCls = 'w-full border border-gray-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-orange-400';

  const clearFilters = () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-slate-100">
              {q ? <>Search: <span className="text-orange-500">"{q}"</span></> : 'All Products'}
            </h1>
            {!loading && (
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                {total.toLocaleString('en-IN')} products found
                {brand && <> in <span className="font-semibold text-gray-700 dark:text-slate-300">{brand}</span></>}
              </p>
            )}
          </div>
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="md:hidden flex items-center gap-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2 text-sm font-semibold text-gray-700 dark:text-slate-300"
          >
            🔧 Filters {hasFilters && <span className="bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">!</span>}
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className={`w-full md:w-60 flex-shrink-0 ${filtersOpen ? 'block' : 'hidden md:block'}`}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 sticky top-20 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-gray-900 dark:text-slate-100">Filters</h2>
                {hasFilters && (
                  <button onClick={clearFilters} className="text-xs text-orange-500 hover:text-orange-600 font-semibold">
                    Clear all
                  </button>
                )}
              </div>

              {/* Sort */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Sort By</label>
                <select value={sort} onChange={e => updateParam('sort', e.target.value)} className={inputCls}>
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Price Range</label>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {PRICE_PRESETS.map(p => (
                    <button
                      key={p.max}
                      onClick={() => updateParam('maxPrice', maxPrice === p.max ? '' : p.max)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                        maxPrice === p.max
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:border-orange-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={minPrice} onChange={e => updateParam('minPrice', e.target.value)} placeholder="Min ₹" className={inputCls} />
                  <input type="number" value={maxPrice} onChange={e => updateParam('maxPrice', e.target.value)} placeholder="Max ₹" className={inputCls} />
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Min Rating</label>
                <select value={minRating} onChange={e => updateParam('minRating', e.target.value)} className={inputCls}>
                  {RATING_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              {/* Brand filter */}
              {brand && (
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Brand</label>
                  <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg px-3 py-2">
                    <span className="text-sm font-medium text-orange-700 dark:text-orange-300 flex-1">{brand}</span>
                    <button onClick={() => updateParam('brand', '')} className="text-orange-500 hover:text-orange-700 text-xs">✕</button>
                  </div>
                </div>
              )}

              {/* Platform filter */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Platform</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { value: '', label: 'All' },
                    { value: 'amazon', label: '🛍️ Amazon' },
                    { value: 'flipkart', label: '⭐ Flipkart' },
                    { value: 'meesho', label: '🎀 Meesho' },
                    { value: 'myntra', label: '👗 Myntra' },
                  ].map(p => {
                    const platform = searchParams.get('platform') || '';
                    return (
                      <button
                        key={p.value}
                        onClick={() => updateParam('platform', p.value)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                          platform === p.value
                            ? 'bg-orange-500 text-white border-orange-500'
                            : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:border-orange-300'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability filter */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Availability</label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={searchParams.get('inStock') === '1'}
                    onChange={e => updateParam('inStock', e.target.checked ? '1' : '')}
                    className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                  />
                  <span className="text-sm text-gray-700 dark:text-slate-300">In Stock Only</span>
                </label>
              </div>

              {/* Discount filter */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Min Discount</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { value: '', label: 'Any' },
                    { value: '10', label: '10%+' },
                    { value: '20', label: '20%+' },
                    { value: '30', label: '30%+' },
                    { value: '50', label: '50%+' },
                  ].map(d => {
                    const minDiscount = searchParams.get('minDiscount') || '';
                    return (
                      <button
                        key={d.value}
                        onClick={() => updateParam('minDiscount', d.value)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                          minDiscount === d.value
                            ? 'bg-green-500 text-white border-green-500'
                            : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:border-green-300'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Categories */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Categories</label>
                <div className="space-y-1">
                  {CATEGORIES.map(cat => (
                    <a key={cat.slug} href={`/category/${cat.slug}`} className="block text-sm text-gray-600 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 py-1 transition-colors">
                      {cat.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="skeleton rounded-2xl aspect-[3/4]" />
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700">
                <p className="text-5xl mb-4">🔍</p>
                <p className="text-xl font-bold text-gray-700 dark:text-slate-300 mb-2">No products found</p>
                <p className="text-gray-400 dark:text-slate-500 text-sm mb-6">Try different keywords or remove filters</p>
                <button onClick={() => router.push('/search')} className="btn-primary text-sm">
                  Browse All Products
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {results.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      showCompare
                      onCompare={toggleCompare}
                      selected={compareIds.includes(product.id)}
                    />
                  ))}
                </div>

                {/* Compare bar */}
                {compareIds.length >= 2 && (
                  <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-600 px-6 py-3 flex items-center gap-4 z-40">
                    <span className="text-sm font-semibold text-gray-700 dark:text-slate-300">{compareIds.length} products selected</span>
                    <a
                      href={`/compare?ids=${compareIds.join(',')}`}
                      className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors"
                    >
                      ⚖️ Compare Now
                    </a>
                    <button onClick={() => setCompareIds([])} className="text-gray-400 hover:text-gray-600 text-sm">Clear</button>
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-1.5 mt-10 flex-wrap">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page <= 1}
                      className="px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 dark:text-slate-300"
                    >
                      ← Prev
                    </button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const p = i + 1;
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                            p === page
                              ? 'bg-orange-500 text-white'
                              : 'border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page >= totalPages}
                      className="px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 dark:text-slate-300"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center text-gray-400">Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}
