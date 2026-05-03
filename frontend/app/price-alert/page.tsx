'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';

function PriceAlertContent() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [productId, setProductId] = useState(searchParams.get('productId') || '');
  const [productName, setProductName] = useState(searchParams.get('name') || '');
  const [targetPrice, setTargetPrice] = useState('');
  const [platform, setPlatform] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !productId) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      await api.setPriceAlert(productId, email, targetPrice ? parseFloat(targetPrice) : undefined, platform);
      setStatus('success');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  const PLATFORMS = [
    { value: '', label: 'Any Platform' },
    { value: 'amazon', label: '🛍️ Amazon India' },
    { value: 'flipkart', label: '⭐ Flipkart' },
    { value: 'meesho', label: '🎀 Meesho' },
    { value: 'myntra', label: '👗 Myntra' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-gray-900 dark:text-slate-100 mb-3">🔔 Price Drop Alerts</h1>
        <p className="text-gray-500 dark:text-slate-500 text-lg max-w-2xl mx-auto">
          Get notified instantly when a product drops to your target price. Never pay more than you should.
        </p>
      </div>

      {/* Main form card */}
      <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-sm p-8 mb-10">
        {status === 'success' ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100 mb-2">Alert Set!</h2>
            <p className="text-gray-500 dark:text-slate-500 mb-2">We'll email you at <strong>{email}</strong> when the price drops.</p>
            {productName && <p className="text-sm text-gray-400 mb-6">Product: {productName}</p>}
            <button onClick={() => { setStatus('idle'); setProductId(''); setProductName(''); setTargetPrice(''); setPlatform(''); }} className="text-orange-600 font-semibold hover:underline">
              Set another alert →
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {productName && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-3 text-sm text-blue-800 dark:text-blue-300">
                📦 Setting alert for: <strong>{productName}</strong>
              </div>
            )}
            {!productName && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">🔗 Product ID</label>
                <input
                  type="text"
                  value={productId}
                  onChange={e => setProductId(e.target.value)}
                  placeholder="Product ID (from product page URL)"
                  required
                  className="w-full border-2 border-gray-200 dark:border-slate-600 focus:border-orange-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors dark:bg-slate-700 dark:text-slate-100"
                />
                <p className="text-xs text-gray-400 mt-1">Visit a product page and click "Set Price Alert" to pre-fill this</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">📧 Your Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full border-2 border-gray-200 dark:border-slate-600 focus:border-orange-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors dark:bg-slate-700 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">💰 Target Price (Optional)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
                  <input
                    type="number"
                    value={targetPrice}
                    onChange={e => setTargetPrice(e.target.value)}
                    placeholder="e.g. 15000"
                    min="1"
                    className="w-full border-2 border-gray-200 dark:border-slate-600 focus:border-orange-400 rounded-xl pl-8 pr-4 py-3 text-sm outline-none transition-colors dark:bg-slate-700 dark:text-slate-100"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Leave empty to alert on any price drop</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">🏪 Platform (Optional)</label>
              <select
                value={platform}
                onChange={e => setPlatform(e.target.value)}
                className="w-full border-2 border-gray-200 dark:border-slate-600 focus:border-orange-400 rounded-xl px-4 py-3 text-sm outline-none transition-colors dark:bg-slate-700 dark:text-slate-100"
              >
                {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>

            {status === 'error' && (
              <p className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 rounded-xl px-4 py-2">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-3.5 rounded-xl transition-colors shadow-lg shadow-orange-200 disabled:opacity-70 text-base"
            >
              {status === 'loading' ? '⏳ Setting alert...' : '🔔 Set Price Alert — Free'}
            </button>
          </form>
        )}
      </div>

      {/* Features */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {[
          { icon: '⚡', title: 'Instant Alerts', desc: 'Get notified within minutes of a price drop' },
          { icon: '📊', title: 'Price History', desc: 'See historical price trends on product pages' },
          { icon: '🏪', title: '4 Platforms', desc: 'Track across Amazon, Flipkart, Meesho & Myntra' },
          { icon: '💯', title: '100% Free', desc: 'No subscription, no credit card needed' },
        ].map(f => (
          <div key={f.title} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">{f.icon}</div>
            <h3 className="font-bold text-gray-900 dark:text-slate-100 text-sm mb-1">{f.title}</h3>
            <p className="text-xs text-gray-500 dark:text-slate-500">{f.desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <p className="text-gray-400 dark:text-slate-600 text-sm mb-4">Or browse deals and set alerts directly from product pages</p>
        <Link href="/search" className="bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 font-semibold px-6 py-2.5 rounded-xl hover:bg-gray-200 transition-colors text-sm">
          Browse Products →
        </Link>
      </div>
    </div>
  );
}

export default function PriceAlertPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-400">Loading...</div>}>
      <PriceAlertContent />
    </Suspense>
  );
}
