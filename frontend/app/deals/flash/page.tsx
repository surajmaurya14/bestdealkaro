'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ui/ProductCard';
import api from '@/lib/api';
import { Product } from '@/types';

function useCountdown(endTime: Date) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0, pct: 100 });

  useEffect(() => {
    const total = endTime.getTime() - Date.now();
    const tick = () => {
      const diff = Math.max(0, endTime.getTime() - Date.now());
      const pct = Math.round((diff / total) * 100);
      setTimeLeft({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
        pct,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  return timeLeft;
}

const FLASH_EVENTS = [
  { title: '⚡ Lightning Deal — Electronics', ends: new Date(Date.now() + 3.5 * 3600000), category: 'mobiles' },
  { title: '🔥 Fashion Flash Sale', ends: new Date(Date.now() + 6 * 3600000), category: 'fashion' },
  { title: '🎧 Audio Blitz', ends: new Date(Date.now() + 11 * 3600000), category: 'headphones' },
];

function FlashTimer({ label, ends, category }: { label: string; ends: Date; category: string }) {
  const { h, m, s, pct } = useCountdown(ends);
  return (
    <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-2xl p-5 mb-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">{label}</h2>
          <p className="text-red-100 text-sm mt-0.5">Limited time — hurry before it ends!</p>
        </div>
        <div className="flex gap-2">
          {[
            { val: String(h).padStart(2, '0'), unit: 'HRS' },
            { val: String(m).padStart(2, '0'), unit: 'MIN' },
            { val: String(s).padStart(2, '0'), unit: 'SEC' },
          ].map(({ val, unit }) => (
            <div key={unit} className="bg-black/30 rounded-xl px-3 py-2 text-center min-w-[54px]">
              <p className="text-2xl font-black font-mono">{val}</p>
              <p className="text-xs text-red-200 font-bold">{unit}</p>
            </div>
          ))}
        </div>
      </div>
      {/* Progress bar */}
      <div className="mt-4 bg-black/20 rounded-full h-1.5">
        <div className="bg-yellow-300 h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-red-100 mt-1">{pct}% of deal time remaining</p>
    </div>
  );
}

export default function FlashDealsPage() {
  const [products, setProducts] = useState<Record<string, Product[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDeals = async () => {
      try {
        const results = await Promise.all(
          FLASH_EVENTS.map(e => api.getProducts({ category: e.category, sort: 'price_asc', limit: 8 }))
        );
        const map: Record<string, Product[]> = {};
        FLASH_EVENTS.forEach((e, i) => {
          map[e.category] = results[i].data || [];
        });
        setProducts(map);
      } catch { }
      setLoading(false);
    };
    loadDeals();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-gray-950 via-red-950 to-orange-950 text-white rounded-3xl p-8 md:p-12 mb-10 overflow-hidden text-center">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-96 h-96 bg-red-500 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-orange-500 rounded-full blur-3xl" />
        </div>
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-red-500/20 border border-red-500/30 text-red-200 rounded-full px-4 py-1.5 text-sm font-semibold mb-4">
            <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
            Live Flash Deals
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-4">⚡ Flash Deals</h1>
          <p className="text-gray-300 text-lg max-w-xl mx-auto mb-6">
            Lightning deals with massive discounts — available for limited hours only.
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-sm">
            {['✅ Massive Discounts', '✅ Limited Hours', '✅ 4 Platforms', '✅ Price Verified'].map(t => (
              <span key={t} className="bg-white/10 rounded-full px-4 py-1.5">{t}</span>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-72 rounded-2xl" />
          ))}
        </div>
      ) : (
        FLASH_EVENTS.map((event) => (
          <section key={event.category} className="mb-14">
            <FlashTimer label={event.title} ends={event.ends} category={event.category} />
            {(products[event.category] || []).length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {(products[event.category] || []).map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400 dark:text-slate-500">
                <p>Flash deals loading... Check back in a moment.</p>
              </div>
            )}
            <div className="text-center mt-6">
              <Link
                href={`/category/${event.category}`}
                className="text-sm font-semibold text-orange-600 dark:text-orange-400 hover:underline"
              >
                Browse all {event.category} deals →
              </Link>
            </div>
          </section>
        ))
      )}

      {/* Why flash deals */}
      <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-100 dark:border-orange-800 rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100 mb-2">⚡ How Flash Deals Work</h2>
        <p className="text-gray-500 dark:text-slate-400 max-w-2xl mx-auto mb-6 text-sm">
          Flash deals are time-limited discounts where stores offer massive price drops for a few hours. Once the timer expires, prices go back to normal. Act fast!
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {[
            { icon: '⏱️', title: 'Time-Limited', desc: 'Deals expire in hours, sometimes minutes. Every second counts.' },
            { icon: '💰', title: 'Mega Discounts', desc: 'Flash deals often have 40-80% off — the best prices of the year.' },
            { icon: '🔔', title: 'Get Alerts', desc: 'Set a price alert so you never miss a deal on your wishlist items.' },
          ].map(s => (
            <div key={s.icon} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-gray-100 dark:border-slate-700">
              <p className="text-3xl mb-3">{s.icon}</p>
              <p className="font-bold text-gray-900 dark:text-slate-100 mb-1 text-sm">{s.title}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
        <Link href="/price-alert" className="inline-block mt-6 bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-xl transition-colors">
          🔔 Set Price Alert
        </Link>
      </div>
    </div>
  );
}
