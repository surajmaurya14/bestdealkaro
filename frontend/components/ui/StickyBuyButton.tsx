'use client';
import { useState, useEffect } from 'react';
import { AffiliateLink, PLATFORM_CONFIG } from '@/types';
import api from '@/lib/api';

export default function StickyBuyButton({ affiliates, productId }: { affiliates: AffiliateLink[]; productId?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!affiliates?.length) return null;
  const available = affiliates.filter(a => a.price > 0);
  const best = available.reduce((min, a) => (min.price === 0 || a.price < min.price ? a : min), { price: 0, platform: '', affiliateUrl: '', originalUrl: '' } as any);
  if (!best.platform) return null;
  const config = PLATFORM_CONFIG[best.platform];

  const handleClick = () => {
    if (productId) api.trackClick(productId, best.platform).catch(() => {});
    window.open(best.affiliateUrl || best.originalUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300 ${visible ? 'translate-y-0' : 'translate-y-full'}`}>
      <div className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Best Price Available</p>
              <p className="text-xl font-bold text-green-600">₹{best.price?.toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-400 dark:text-slate-500">on {config?.name || best.platform}</p>
            </div>
            <button
              onClick={handleClick}
              className="flex-1 max-w-xs bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-xl text-center transition-colors text-base"
            >
              Buy Now {config?.logo}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
