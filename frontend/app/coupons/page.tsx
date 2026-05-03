'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Coupon } from '@/types';

const PLATFORMS = ['all', 'amazon', 'flipkart', 'meesho', 'myntra'];
const PLATFORM_CONFIG: Record<string, { name: string; color: string; bg: string; logo: string }> = {
  amazon:   { name: 'Amazon', color: '#FF9900', bg: '#FFF8EC', logo: '🛍️' },
  flipkart: { name: 'Flipkart', color: '#2874F0', bg: '#EBF3FF', logo: '⭐' },
  meesho:   { name: 'Meesho', color: '#F43397', bg: '#FFF0F7', logo: '🎀' },
  myntra:   { name: 'Myntra', color: '#FF3E6C', bg: '#FFF0F3', logo: '👗' },
  all:      { name: 'All Stores', color: '#6B7280', bg: '#F9FAFB', logo: '🏷️' },
};

function CouponCard({ coupon }: { coupon: Coupon }) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const platform = PLATFORM_CONFIG[coupon.platform] || PLATFORM_CONFIG.all;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(coupon.code).catch(() => {});
    setCopied(true);
    api.trackCoupon(coupon.id).catch(() => {});
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRevealAndGo = () => {
    setRevealed(true);
    api.trackCoupon(coupon.id).catch(() => {});
    if (coupon.affiliateUrl) {
      setTimeout(() => window.open(coupon.affiliateUrl, '_blank', 'noopener,noreferrer'), 800);
    }
  };

  const isExpiring = coupon.expiresAt
    ? new Date(coupon.expiresAt).getTime() - Date.now() < 2 * 24 * 60 * 60 * 1000
    : false;
  const daysLeft = coupon.expiresAt
    ? Math.max(0, Math.ceil((new Date(coupon.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all overflow-hidden">
      {/* Top strip */}
      <div className="h-1.5" style={{ backgroundColor: platform.color }} />

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{platform.logo}</span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide" style={{ color: platform.color }}>
                {platform.name}
              </p>
              {coupon.verified && (
                <span className="text-xs bg-green-100 text-green-700 font-semibold px-1.5 py-0.5 rounded-full">
                  ✓ Verified
                </span>
              )}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="font-extrabold text-xl text-green-600">{coupon.discount}</p>
          </div>
        </div>

        <h3 className="font-bold text-gray-900 dark:text-slate-100 text-sm mb-1 leading-snug">{coupon.title}</h3>
        {coupon.description && (
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-3 leading-relaxed line-clamp-2">{coupon.description}</p>
        )}

        {/* Details row */}
        <div className="flex flex-wrap gap-2 mb-4 text-xs text-gray-500">
          {coupon.minOrder > 0 && <span className="bg-gray-50 dark:bg-slate-700 px-2 py-0.5 rounded text-gray-600 dark:text-slate-300">Min: ₹{coupon.minOrder.toLocaleString('en-IN')}</span>}
          {coupon.maxDiscount > 0 && <span className="bg-gray-50 dark:bg-slate-700 px-2 py-0.5 rounded text-gray-600 dark:text-slate-300">Max: ₹{coupon.maxDiscount.toLocaleString('en-IN')}</span>}
          {coupon.usageCount > 0 && <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded">{coupon.usageCount.toLocaleString()} used</span>}
          {daysLeft !== null && (
            <span className={`px-2 py-0.5 rounded font-medium ${isExpiring ? 'bg-red-50 text-red-600' : 'bg-yellow-50 text-yellow-700'}`}>
              {isExpiring ? `⚠️ ${daysLeft}d left` : `${daysLeft}d left`}
            </span>
          )}
        </div>

        {/* CTA */}
        {coupon.code ? (
          <div className="space-y-2">
            <div
              className="flex items-center justify-between bg-gray-50 dark:bg-slate-700 border-2 border-dashed border-gray-300 dark:border-slate-500 rounded-xl px-3 py-2 cursor-pointer hover:border-green-400 transition-colors"
              onClick={handleCopy}
            >
              <span className="font-mono font-bold text-gray-800 text-sm tracking-widest">
                {revealed ? coupon.code : coupon.code.slice(0, 3) + '•••••'}
              </span>
              <button className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${copied ? 'bg-green-500 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                {copied ? '✓ Copied!' : 'Copy'}
              </button>
            </div>
            {coupon.affiliateUrl && (
              <a href={coupon.affiliateUrl} target="_blank" rel="noopener noreferrer"
                onClick={() => api.trackCoupon(coupon.id).catch(() => {})}
                className="block w-full text-center text-sm font-semibold py-2.5 rounded-xl transition-colors text-white"
                style={{ backgroundColor: platform.color }}>
                Shop Now on {platform.name} →
              </a>
            )}
          </div>
        ) : (
          <button onClick={handleRevealAndGo}
            className="w-full text-sm font-bold py-2.5 rounded-xl text-white transition-all"
            style={{ backgroundColor: platform.color }}>
            {revealed ? 'Opening...' : `Reveal Deal & Shop`}
          </button>
        )}
      </div>
    </div>
  );
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { limit: '40' };
    if (platform && platform !== 'all') params.platform = platform;
    api.getCoupons(params)
      .then((d: any) => { setCoupons(d.data || []); setTotal(d.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [platform]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-r from-orange-500 to-pink-600 text-white rounded-2xl p-8 mb-10 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-2">🏷️ Coupons & Promo Codes</h1>
        <p className="text-orange-100 text-lg mb-4">Verified deals on Amazon, Flipkart, Meesho & Myntra. Copy code and save instantly.</p>
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur rounded-full px-5 py-2 text-sm font-semibold">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          {total} active coupons
        </div>
      </div>

      {/* Platform filter */}
      <div className="flex flex-wrap gap-3 mb-8">
        {PLATFORMS.map(p => {
          const cfg = PLATFORM_CONFIG[p];
          const active = (platform === p) || (!platform && p === 'all');
          return (
            <button key={p} onClick={() => setPlatform(p === 'all' ? '' : p)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${active ? 'border-transparent text-white shadow-md' : 'border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-500'}`}
              style={active ? { backgroundColor: cfg.color } : {}}>
              <span>{cfg.logo}</span>
              {cfg.name}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton rounded-2xl h-48" />
          ))}
        </div>
      ) : coupons.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {coupons.map(c => <CouponCard key={c.id} coupon={c} />)}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🏷️</p>
          <p className="text-lg font-medium">No coupons available right now.</p>
          <p className="text-sm">Check back soon — we add new deals daily!</p>
        </div>
      )}

      {/* How to use */}
      <div className="mt-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-8 border border-blue-100 dark:border-blue-800">
        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 text-center mb-8">How to Use Coupons</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '1', icon: '🔍', title: 'Find Your Coupon', desc: 'Browse coupons by store or category' },
            { step: '2', icon: '📋', title: 'Copy the Code', desc: 'Click Copy to grab the promo code' },
            { step: '3', icon: '🛒', title: 'Shop the Store', desc: 'Click Shop Now to visit the store' },
            { step: '4', icon: '💰', title: 'Apply & Save', desc: 'Paste code at checkout and save!' },
          ].map(s => (
            <div key={s.step} className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl mx-auto mb-3">{s.icon}</div>
              <h3 className="font-bold text-gray-800 dark:text-slate-200 mb-1">{s.title}</h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
