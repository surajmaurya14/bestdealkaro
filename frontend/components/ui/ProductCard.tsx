'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import WishlistButton from './WishlistButton';
import dynamic from 'next/dynamic';

const QuickViewModal = dynamic(() => import('./QuickViewModal'), { ssr: false });

interface Props {
  product: Product;
  showCompare?: boolean;
  onCompare?: (id: string) => void;
  selected?: boolean;
}

export default function ProductCard({ product, showCompare, onCompare, selected }: Props) {
  const [quickView, setQuickView] = useState(false);

  const lowestAffiliate = product.affiliates?.reduce((min: any, a: any) =>
    a.price > 0 && (min.price === 0 || a.price < min.price) ? a : min,
    { price: 0, platform: '', affiliateUrl: '' }
  );

  const highestMRP = product.affiliates?.reduce((max: number, a: any) => a.mrp > max ? a.mrp : max, 0) || 0;
  const discount = highestMRP > 0 && product.lowestPrice > 0
    ? Math.round(((highestMRP - product.lowestPrice) / highestMRP) * 100)
    : 0;

  const platformCount = product.affiliates?.filter((a: any) => a.price > 0).length || 0;

  return (
    <>
      <div className={`card group flex flex-col h-full relative ${selected ? 'ring-2 ring-orange-500 dark:ring-orange-400' : ''}`}>
        {/* Image area */}
        <Link href={`/product/${product.slug}`} className="block relative">
          <div className="relative aspect-square bg-gray-50 dark:bg-slate-700 rounded-t-xl overflow-hidden">
            {product.images?.[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-5xl">📦</div>
            )}
            {product.featured && (
              <span className="absolute top-2 left-2 badge-featured text-xs">⭐ Top Pick</span>
            )}
            {discount >= 10 && (
              <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full shadow">
                {discount}% OFF
              </span>
            )}
          </div>
        </Link>

        {/* Quick View button - appears on hover */}
        <button
          onClick={() => setQuickView(true)}
          className="absolute left-0 right-0 bottom-[140px] mx-3 bg-gray-900/80 hover:bg-gray-900 text-white text-xs font-semibold py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
        >
          Quick View
        </button>

        <div className="p-3 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-1 mb-0.5">
            {product.brand && (
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wide truncate">
                {product.brand}
              </p>
            )}
            <WishlistButton productId={product.id} productName={product.name} size="sm" />
          </div>

          <Link href={`/product/${product.slug}`}>
            <h3 className="font-semibold text-gray-800 dark:text-slate-200 text-sm line-clamp-2 hover:text-orange-500 dark:hover:text-orange-400 transition-colors mb-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {product.rating > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={`text-xs ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-200 dark:text-slate-600'}`}>★</span>
                ))}
              </div>
              <span className="text-xs font-medium text-gray-600 dark:text-slate-400">{product.rating.toFixed(1)}</span>
              {product.reviewCount > 0 && (
                <span className="text-xs text-gray-400 dark:text-slate-500">
                  ({product.reviewCount > 999 ? `${(product.reviewCount / 1000).toFixed(1)}k` : product.reviewCount})
                </span>
              )}
            </div>
          )}

          <div className="mt-auto">
            {product.lowestPrice > 0 ? (
              <div className="mb-2">
                <div className="flex items-baseline gap-2">
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">
                    ₹{product.lowestPrice.toLocaleString('en-IN')}
                  </p>
                  {highestMRP > product.lowestPrice && (
                    <p className="text-xs text-gray-400 dark:text-slate-500 line-through">
                      ₹{highestMRP.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
                {platformCount > 0 && (
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    Best of {platformCount} store{platformCount !== 1 ? 's' : ''}
                    {lowestAffiliate?.platform && (
                      <span> · <span className="capitalize">{lowestAffiliate.platform}</span></span>
                    )}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 dark:text-slate-500 mb-2">Price not available</p>
            )}

            <div className="flex gap-2">
              <Link
                href={`/product/${product.slug}`}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold py-2 px-3 rounded-lg text-center transition-colors"
              >
                Compare Prices
              </Link>
              {showCompare && (
                <button
                  onClick={() => onCompare?.(product.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    selected
                      ? 'bg-orange-100 dark:bg-orange-900/40 border-orange-500 text-orange-700 dark:text-orange-300'
                      : 'border-gray-300 dark:border-slate-600 text-gray-600 dark:text-slate-400 hover:border-orange-400'
                  }`}
                >
                  {selected ? '✓' : '+'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {quickView && <QuickViewModal product={product} onClose={() => setQuickView(false)} />}
    </>
  );
}
