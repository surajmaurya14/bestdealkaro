'use client';

import { AffiliateLink, PLATFORM_CONFIG } from '@/types';
import api from '@/lib/api';

interface Props {
  affiliate: AffiliateLink;
  isLowest?: boolean;
  size?: 'sm' | 'md' | 'lg';
  productId?: string;
  seoPageId?: string;
}

export default function AffiliateButton({ affiliate, isLowest, size = 'md', productId, seoPageId }: Props) {
  const config = PLATFORM_CONFIG[affiliate.platform] || {
    name: affiliate.platform,
    color: '#666',
    bgColor: '#f5f5f5',
    logo: '🛒',
    cta: 'Buy Now',
  };

  const sizeClasses = {
    sm: 'py-2 px-3 text-sm',
    md: 'py-3 px-4 text-base',
    lg: 'py-4 px-6 text-lg',
  };

  const handleClick = () => {
    // Track click
    if (productId) {
      api.trackClick(productId, affiliate.platform, seoPageId).catch(() => {});
    }
    window.open(affiliate.affiliateUrl || affiliate.originalUrl, '_blank', 'noopener,noreferrer');
  };

  const discountPct = affiliate.discount > 0
    ? affiliate.discount
    : affiliate.mrp > 0 && affiliate.price > 0
      ? Math.round(((affiliate.mrp - affiliate.price) / affiliate.mrp) * 100)
      : 0;

  return (
    <div className={`relative ${isLowest ? 'ring-2 ring-green-500 rounded-xl' : ''}`}>
      {isLowest && (
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap z-10">
          🏆 Best Price
        </span>
      )}
      <button
        onClick={handleClick}
        className={`w-full flex items-center justify-between gap-3 rounded-xl border-2 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${sizeClasses[size]}`}
        style={{
          backgroundColor: config.bgColor,
          borderColor: isLowest ? '#22c55e' : config.color + '30',
        }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">{config.logo}</span>
          <div className="text-left">
            <p className="font-semibold text-gray-800 dark:text-slate-200">{config.name}</p>
            <p className="text-xs text-gray-500">
              {affiliate.availability || 'Check availability'}
            </p>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          {affiliate.price > 0 && (
            <p className="font-bold text-gray-900 dark:text-slate-100">₹{affiliate.price.toLocaleString('en-IN')}</p>
          )}
          {affiliate.mrp > 0 && affiliate.mrp > affiliate.price && (
            <p className="text-xs text-gray-400 dark:text-slate-500 line-through">₹{affiliate.mrp.toLocaleString('en-IN')}</p>
          )}
          {discountPct > 0 && (
            <p className="text-xs font-bold text-green-600">{discountPct}% OFF</p>
          )}
        </div>
      </button>
    </div>
  );
}
