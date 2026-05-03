'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product, PLATFORM_CONFIG } from '@/types';
import WishlistButton from './WishlistButton';
import ShareButton from './ShareButton';
import api from '@/lib/api';

interface Props {
  product: Product;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: Props) {
  const availableAffiliates = product.affiliates?.filter(a => a.price > 0) || [];
  const lowestPrice = availableAffiliates.length ? Math.min(...availableAffiliates.map(a => a.price)) : 0;
  const highestMRP = product.affiliates?.reduce((max, a) => a.mrp > max ? a.mrp : max, 0) || 0;
  const discount = highestMRP > 0 && lowestPrice > 0
    ? Math.round(((highestMRP - lowestPrice) / highestMRP) * 100)
    : 0;
  const cheapest = availableAffiliates.find(a => a.price === lowestPrice);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleBuy = (affiliate: any) => {
    api.trackClick(product.id, affiliate.platform).catch(() => {});
    window.open(affiliate.affiliateUrl || affiliate.originalUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fade-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-full flex items-center justify-center text-gray-500 dark:text-slate-400 transition-colors text-lg"
          aria-label="Close"
        >
          ×
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image */}
          <div className="relative aspect-square bg-gray-50 dark:bg-slate-700 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none overflow-hidden">
            {product.images?.[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-contain p-6"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-7xl">📦</div>
            )}
            {discount >= 10 && (
              <span className="absolute top-3 left-3 bg-red-500 text-white text-sm font-black px-2 py-1 rounded-full">
                {discount}% OFF
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col">
            {product.brand && (
              <p className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wide mb-1">{product.brand}</p>
            )}
            <h2 className="font-bold text-gray-900 dark:text-slate-100 text-base leading-snug mb-3">{product.name}</h2>

            {/* Rating */}
            {product.rating > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={`text-sm ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-200 dark:text-slate-600'}`}>★</span>
                  ))}
                </div>
                <span className="text-sm font-semibold text-gray-600 dark:text-slate-400">{product.rating.toFixed(1)}</span>
                {product.reviewCount > 0 && <span className="text-xs text-gray-400">({product.reviewCount.toLocaleString()})</span>}
              </div>
            )}

            {/* Price */}
            {lowestPrice > 0 && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-3 mb-4">
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-0.5">Best Price</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl font-black text-green-600 dark:text-green-400">₹{lowestPrice.toLocaleString('en-IN')}</p>
                  {highestMRP > lowestPrice && (
                    <p className="text-sm text-gray-400 line-through">₹{highestMRP.toLocaleString('en-IN')}</p>
                  )}
                </div>
                {cheapest && <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">on {cheapest.platform}</p>}
              </div>
            )}

            {/* Short desc */}
            {product.shortDesc && (
              <p className="text-sm text-gray-600 dark:text-slate-400 mb-4 line-clamp-3 leading-relaxed">{product.shortDesc}</p>
            )}

            {/* Buy buttons */}
            <div className="space-y-2 mb-4">
              {availableAffiliates.slice(0, 3).map(affiliate => {
                const config = PLATFORM_CONFIG[affiliate.platform];
                return (
                  <button
                    key={affiliate.platform}
                    onClick={() => handleBuy(affiliate)}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border-2 transition-all hover:scale-[1.01] text-sm font-semibold"
                    style={{ borderColor: config?.color + '50', backgroundColor: config?.bgColor }}
                  >
                    <span>{config?.logo} {config?.name || affiliate.platform}</span>
                    <span className="font-black text-gray-900">
                      {affiliate.price > 0 ? `₹${affiliate.price.toLocaleString('en-IN')}` : 'Check Price'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 mt-auto">
              <Link
                href={`/product/${product.slug}`}
                className="flex-1 text-center text-sm font-semibold text-orange-600 dark:text-orange-400 border border-orange-300 dark:border-orange-700 rounded-xl py-2 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
                onClick={onClose}
              >
                View Full Details →
              </Link>
              <WishlistButton productId={product.id} productName={product.name} size="md" showLabel />
              <ShareButton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
