'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const BANNERS = [
  {
    id: 1,
    badge: '🔥 Flash Sale',
    title: 'Up to 80% OFF\nElectronics',
    subtitle: 'Phones, Laptops, TVs & more on Amazon & Flipkart',
    cta: 'Shop Electronics →',
    href: '/category/mobiles',
    bg: 'from-gray-950 via-gray-900 to-orange-950',
    accent: 'from-orange-400 to-red-400',
    pill: 'bg-orange-500/20 border-orange-500/30 text-orange-300',
  },
  {
    id: 2,
    badge: '🏷️ Coupon Alert',
    title: 'Extra 10-25%\nWith Codes',
    subtitle: 'Exclusive promo codes on every major Indian store',
    cta: 'Get Coupons →',
    href: '/coupons',
    bg: 'from-gray-950 via-blue-950 to-indigo-950',
    accent: 'from-blue-400 to-cyan-400',
    pill: 'bg-blue-500/20 border-blue-500/30 text-blue-300',
  },
  {
    id: 3,
    badge: '⚖️ Compare & Save',
    title: 'Best Price\nGuaranteed',
    subtitle: 'Compare prices across Amazon, Flipkart, Meesho & Myntra',
    cta: 'Compare Prices →',
    href: '/compare',
    bg: 'from-gray-950 via-green-950 to-emerald-950',
    accent: 'from-green-400 to-emerald-400',
    pill: 'bg-green-500/20 border-green-500/30 text-green-300',
  },
  {
    id: 4,
    badge: '🏆 Buying Guides',
    title: "India's Smartest\nDeal Finder",
    subtitle: '36+ expert buying guides at every budget — researched for you',
    cta: 'Browse Guides →',
    href: '/best',
    bg: 'from-gray-950 via-purple-950 to-violet-950',
    accent: 'from-purple-400 to-violet-400',
    pill: 'bg-purple-500/20 border-purple-500/30 text-purple-300',
  },
];

export default function HeroBannerCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent(c => (c + 1) % BANNERS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const banner = BANNERS[current];

  return (
    <section className={`relative bg-gradient-to-br ${banner.bg} text-white overflow-hidden transition-all duration-700`}>
      {/* Background blobs */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-orange-500 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-red-500 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-14 md:py-20">
        <div className="max-w-3xl">
          <div className={`inline-flex items-center gap-2 ${banner.pill} border rounded-full px-4 py-1.5 text-sm font-medium mb-6`}>
            <span className="w-2 h-2 bg-current rounded-full animate-pulse" />
            {banner.badge}
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-5 whitespace-pre-line">
            {banner.title.split('\n')[0]}<br />
            <span className={`text-transparent bg-clip-text bg-gradient-to-r ${banner.accent}`}>
              {banner.title.split('\n')[1]}
            </span>
          </h1>

          <p className="text-gray-300 text-lg mb-8 max-w-2xl">{banner.subtitle}</p>

          <div className="flex flex-wrap gap-3 mb-10">
            <Link href={banner.href}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-7 py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/30 text-base">
              {banner.cta}
            </Link>
            <Link href="/coupons"
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-7 py-3.5 rounded-xl transition-all backdrop-blur border border-white/20 text-base">
              🏷️ Get Coupons
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-400">
            {['✅ 100% Free', '✅ Verified Coupons', '✅ Live Prices', '✅ No Login Required'].map(t => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-6 right-6 flex gap-2">
          {BANNERS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all ${i === current ? 'bg-orange-400 w-6' : 'bg-white/30 w-2 hover:bg-white/50'}`}
            />
          ))}
        </div>

        {/* Arrow navigation */}
        <button
          onClick={() => setCurrent(c => (c - 1 + BANNERS.length) % BANNERS.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-all backdrop-blur border border-white/20"
          aria-label="Previous slide"
        >
          ‹
        </button>
        <button
          onClick={() => setCurrent(c => (c + 1) % BANNERS.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-all backdrop-blur border border-white/20"
          aria-label="Next slide"
        >
          ›
        </button>
      </div>
    </section>
  );
}
