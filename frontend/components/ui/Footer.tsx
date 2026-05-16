'use client';

import Link from 'next/link';
import { useState } from 'react';
import api from '@/lib/api';

const LINKS = {
  deals: [
    { href: '/deals', label: "Today's Deals" },
    { href: '/coupons', label: 'Coupon Codes' },
    { href: '/cashback', label: 'Cashback Offers' },
    { href: '/price-alert', label: 'Price Drop Alerts' },
    { href: '/compare', label: 'Compare Prices' },
    { href: '/wishlist', label: 'My Wishlist' },
  ],
  stores: [
    { href: '/stores/amazon', label: 'Amazon Deals' },
    { href: '/stores/flipkart', label: 'Flipkart Offers' },
    { href: '/stores/meesho', label: 'Meesho Coupons' },
    { href: '/stores/myntra', label: 'Myntra Promo Codes' },
    { href: '/stores/nykaa', label: 'Nykaa Offers' },
    { href: '/stores', label: 'All Stores \u2192' },
  ],
  guides: [
    { href: '/best/best-smartphones', label: 'Best Smartphones' },
    { href: '/best/best-laptops', label: 'Best Laptops' },
    { href: '/best/best-headphones', label: 'Best Headphones' },
    { href: '/best/best-smart-tvs', label: 'Best Smart TVs' },
    { href: '/best', label: 'All Buying Guides \u2192' },
  ],
  company: [
    { href: '/about', label: 'About Us' },
    { href: '/blog', label: 'Blog' },
    { href: '/contact', label: 'Contact' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Use' },
  ],
};

const STORES = [
  { name: 'Amazon', icon: '\ud83d\udecd\ufe0f', cashback: '9%', color: 'text-orange-400' },
  { name: 'Flipkart', icon: '\u2b50', cashback: '10%', color: 'text-blue-400' },
  { name: 'Meesho', icon: '\ud83c\udf80', cashback: '15%', color: 'text-pink-400' },
  { name: 'Myntra', icon: '\ud83d\udc57', cashback: '8%', color: 'text-red-400' },
  { name: 'Nykaa', icon: '\ud83d\udc84', cashback: '12%', color: 'text-pink-300' },
  { name: 'Ajio', icon: '\ud83d\uded2', cashback: '6%', color: 'text-purple-400' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setStatus('loading');
    try {
      await api.subscribe(email);
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <footer className="bg-gray-900 dark:bg-slate-950 text-gray-300 dark:text-slate-400">
      {/* Newsletter */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-white font-black text-xl">\ud83d\udce2 Never miss a deal</h3>
            <p className="text-orange-100 text-sm mt-0.5">Get exclusive coupons & price alerts in your inbox</p>
          </div>
          {status === 'success' ? (
            <div className="bg-white/20 text-white text-sm font-bold px-6 py-3 rounded-xl">
              \u2705 Subscribed! Deal alerts coming your way.
            </div>
          ) : (
            <div className="w-full md:w-auto">
              <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-1 md:w-72 px-4 py-2.5 rounded-xl text-gray-800 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="bg-gray-900 hover:bg-black disabled:opacity-70 text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap"
                >
                  {status === 'loading' ? '...' : 'Subscribe'}
                </button>
              </form>
              {status === 'error' && (
                <p className="text-white/90 text-xs mt-1.5">Couldn\u2019t save your email \u2014 please try again.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Store cashback strip */}
      <div className="border-b border-gray-800 dark:border-slate-800 py-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {STORES.map((s) => (
              <Link key={s.name} href={`/stores/${s.name.toLowerCase()}`}
                className="flex items-center gap-1.5 text-sm hover:text-orange-400 transition-colors group">
                <span>{s.icon}</span>
                <span className="text-gray-400 dark:text-slate-500 group-hover:text-orange-400">{s.name}</span>
                <span className={`font-bold text-xs ${s.color}`}>{s.cashback} cashback</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer links */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center text-white font-black text-sm shadow">BD</div>
              <div>
                <span className="font-black text-white text-lg">BestDeal</span>
                <span className="font-black text-orange-500 text-lg">Karo</span>
              </div>
            </Link>
            <p className="text-gray-400 dark:text-slate-500 text-xs leading-relaxed mb-4">
              India's smartest platform for cashback, coupons & price comparison across Amazon, Flipkart, Meesho & Myntra.
            </p>
            <div className="flex gap-3">
              {['Twitter', 'Facebook', 'Instagram', 'YouTube'].map((s) => (
                <a key={s} href="#" className="w-8 h-8 bg-gray-800 dark:bg-slate-800 rounded-full flex items-center justify-center text-xs hover:bg-orange-500 transition-colors" title={s}>{s[0]}</a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white dark:text-slate-200 font-bold text-sm mb-3">Deals & Savings</h4>
            <ul className="space-y-2">{LINKS.deals.map((l) => (<li key={l.href}><Link href={l.href} className="text-xs text-gray-400 hover:text-orange-400 transition-colors">{l.label}</Link></li>))}</ul>
          </div>
          <div>
            <h4 className="text-white dark:text-slate-200 font-bold text-sm mb-3">Top Stores</h4>
            <ul className="space-y-2">{LINKS.stores.map((l) => (<li key={l.href}><Link href={l.href} className="text-xs text-gray-400 hover:text-orange-400 transition-colors">{l.label}</Link></li>))}</ul>
          </div>
          <div>
            <h4 className="text-white dark:text-slate-200 font-bold text-sm mb-3">Buying Guides</h4>
            <ul className="space-y-2">{LINKS.guides.map((l) => (<li key={l.href}><Link href={l.href} className="text-xs text-gray-400 hover:text-orange-400 transition-colors">{l.label}</Link></li>))}</ul>
          </div>
          <div>
            <h4 className="text-white dark:text-slate-200 font-bold text-sm mb-3">Company</h4>
            <ul className="space-y-2">{LINKS.company.map((l) => (<li key={l.href}><Link href={l.href} className="text-xs text-gray-400 hover:text-orange-400 transition-colors">{l.label}</Link></li>))}</ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800 dark:border-slate-800 py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-500 dark:text-slate-600">
          <p>\u00a9 {new Date().getFullYear()} BestDealKaro. All rights reserved.</p>
          <p className="text-center">\u26a0\ufe0f Affiliate Disclosure: We earn commission on purchases through our links, at no extra cost to you.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-orange-400 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-orange-400 transition-colors">Terms</Link>
            <Link href="/contact" className="hover:text-orange-400 transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
