'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Product, PLATFORM_CONFIG } from '@/types';
import api from '@/lib/api';

function ComparePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [addSearch, setAddSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const idsParam = searchParams.get('ids');

  useEffect(() => {
    if (!idsParam) return;
    const ids = idsParam.split(',').filter(Boolean);
    if (ids.length < 1) return;

    setLoading(true);
    api.compareProducts(ids)
      .then((data) => setProducts(data.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [idsParam]);

  const handleAddSearch = async (q: string) => {
    setAddSearch(q);
    if (q.length < 2) { setSearchResults([]); return; }
    setSearchLoading(true);
    try {
      const data = await api.searchProducts({ q, limit: 5 });
      setSearchResults(data.data || []);
    } catch { setSearchResults([]); }
    finally { setSearchLoading(false); }
  };

  const addProduct = (p: Product) => {
    if (products.find(x => x.id === p.id) || products.length >= 4) return;
    const newIds = [...(idsParam?.split(',').filter(Boolean) || []), p.id];
    router.push(`/compare?ids=${newIds.join(',')}`);
    setAddSearch('');
    setSearchResults([]);
  };

  const removeProduct = (id: string) => {
    const newIds = (idsParam?.split(',') || []).filter(x => x !== id);
    if (newIds.length === 0) router.push('/compare');
    else router.push(`/compare?ids=${newIds.join(',')}`);
  };

  // Collect all spec keys
  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => p.specs?.map((s) => s.key) || []))
  );

  // All platforms present
  const allPlatforms = Array.from(
    new Set(products.flatMap((p) => p.affiliates?.map((a) => a.platform) || []))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">⚖️ Compare Products</h1>
        <Link href="/search" className="btn-secondary text-sm">+ Add from Search</Link>
      </div>

      {/* Add product search */}
      {products.length > 0 && products.length < 4 && (
        <div className="relative mb-6 max-w-md">
          <input
            type="text"
            value={addSearch}
            onChange={e => handleAddSearch(e.target.value)}
            placeholder="Search to add another product..."
            className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 dark:bg-slate-800 dark:text-slate-200"
          />
          {(searchResults.length > 0 || searchLoading) && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-100 dark:border-slate-700 z-20">
              {searchLoading && <div className="px-4 py-3 text-sm text-gray-400">Searching...</div>}
              {searchResults.map(p => (
                <button key={p.id} onClick={() => addProduct(p)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 text-left">
                  {p.images?.[0] && (
                    <div className="w-10 h-10 relative rounded bg-gray-100 flex-shrink-0">
                      <Image src={p.images[0]} alt={p.name} fill className="object-contain p-1" sizes="40px" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 dark:text-slate-200 truncate">{p.name}</p>
                    <p className="text-xs text-green-600 font-semibold">₹{p.lowestPrice?.toLocaleString('en-IN')}</p>
                  </div>
                  <span className="text-xs text-blue-600 flex-shrink-0">+ Add</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {(!idsParam || products.length === 0) && !loading ? (
        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700">
          <p className="text-5xl mb-6">⚖️</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">Compare Products Side by Side</h2>
          <p className="text-gray-500 dark:text-slate-500 mb-8 max-w-md mx-auto">
            Compare prices, specs, and features across multiple products. Add products from search or product pages.
          </p>
          <Link href="/search" className="btn-primary">Browse Products</Link>
        </div>
      ) : loading ? (
        <div className="flex gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex-1 skeleton rounded-2xl h-96" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-max">
            {/* Product headers */}
            <thead>
              <tr>
                <td className="w-48 p-3 bg-gray-100 dark:bg-slate-800 rounded-tl-xl font-semibold text-gray-500 dark:text-slate-400 text-sm"></td>
                {products.map(p => (
                  <td key={p.id} className="p-3 bg-white dark:bg-slate-800 border-l border-gray-100 dark:border-slate-700 text-center min-w-52">
                    <div className="relative">
                      <button onClick={() => removeProduct(p.id)} className="absolute -top-1 -right-1 w-6 h-6 bg-red-100 dark:bg-red-900/40 text-red-500 rounded-full text-xs hover:bg-red-200 transition-colors">×</button>
                      {p.images?.[0] && (
                        <div className="relative w-28 h-28 mx-auto mb-3">
                          <Image src={p.images[0]} alt={p.name} fill className="object-contain" sizes="112px" />
                        </div>
                      )}
                      <Link href={`/product/${p.slug}`} className="font-semibold text-gray-900 dark:text-slate-100 text-sm hover:text-orange-500 line-clamp-2">{p.name}</Link>
                      {p.brand && <p className="text-xs text-blue-600 mt-0.5">{p.brand}</p>}
                    </div>
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Price row */}
              <tr className="border-t border-gray-100 dark:border-slate-700">
                <td className="p-3 bg-gray-50 dark:bg-slate-800/50 text-sm font-semibold text-gray-600 dark:text-slate-400">💰 Best Price</td>
                {products.map(p => {
                  const lowestPrice = p.affiliates?.filter(a => a.price > 0).reduce((min, a) => a.price < min ? a.price : min, Infinity) || 0;
                  const isLowest = products.every(op => {
                    const opLow = op.affiliates?.filter(a => a.price > 0).reduce((m, a) => a.price < m ? a.price : m, Infinity) || 0;
                    return lowestPrice <= opLow;
                  });
                  return (
                    <td key={p.id} className="p-3 bg-white dark:bg-slate-800 border-l border-gray-100 dark:border-slate-700 text-center">
                      <span className={`text-lg font-black ${isLowest ? 'text-green-600 dark:text-green-400' : 'text-gray-800 dark:text-slate-200'}`}>
                        {lowestPrice > 0 ? `₹${lowestPrice.toLocaleString('en-IN')}` : 'N/A'}
                      </span>
                      {isLowest && <p className="text-xs text-green-600 font-semibold mt-0.5">✓ Best Deal</p>}
                    </td>
                  );
                })}
              </tr>
              {/* Rating row */}
              <tr className="border-t border-gray-100 dark:border-slate-700">
                <td className="p-3 bg-gray-50 dark:bg-slate-800/50 text-sm font-semibold text-gray-600 dark:text-slate-400">⭐ Rating</td>
                {products.map(p => (
                  <td key={p.id} className="p-3 bg-white dark:bg-slate-800 border-l border-gray-100 dark:border-slate-700 text-center">
                    {p.rating > 0 ? (
                      <span className="font-semibold text-yellow-600 dark:text-yellow-400">{p.rating.toFixed(1)} ★</span>
                    ) : <span className="text-gray-400 text-sm">—</span>}
                  </td>
                ))}
              </tr>
              {/* Platform prices */}
              {allPlatforms.map(platform => (
                <tr key={platform} className="border-t border-gray-100 dark:border-slate-700">
                  <td className="p-3 bg-gray-50 dark:bg-slate-800/50 text-sm font-semibold text-gray-600 dark:text-slate-400 capitalize">
                    {PLATFORM_CONFIG[platform]?.logo} {PLATFORM_CONFIG[platform]?.name || platform}
                  </td>
                  {products.map(p => {
                    const aff = p.affiliates?.find(a => a.platform === platform);
                    return (
                      <td key={p.id} className="p-3 bg-white dark:bg-slate-800 border-l border-gray-100 dark:border-slate-700 text-center">
                        {aff && aff.price > 0 ? (
                          <div>
                            <p className="font-semibold text-gray-800 dark:text-slate-200">₹{aff.price.toLocaleString('en-IN')}</p>
                            {aff.affiliateUrl && (
                              <a href={aff.affiliateUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">Buy now →</a>
                            )}
                          </div>
                        ) : <span className="text-gray-300 dark:text-slate-600 text-sm">—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {/* Specs */}
              {allSpecKeys.slice(0, 20).map(key => (
                <tr key={key} className="border-t border-gray-100 dark:border-slate-700">
                  <td className="p-3 bg-gray-50 dark:bg-slate-800/50 text-sm text-gray-600 dark:text-slate-400 font-medium">{key}</td>
                  {products.map(p => {
                    const spec = p.specs?.find(s => s.key === key);
                    return (
                      <td key={p.id} className="p-3 bg-white dark:bg-slate-800 border-l border-gray-100 dark:border-slate-700 text-center text-sm text-gray-700 dark:text-slate-300">
                        {spec?.value || <span className="text-gray-300 dark:text-slate-600">—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ComparePageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center text-gray-400">Loading comparison...</div>}>
      <ComparePage />
    </Suspense>
  );
}
