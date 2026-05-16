'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getStoredAuth } from '@/lib/auth';
import api from '@/lib/api';

interface Alert {
  id: string;
  productSlug?: string;
  productName?: string;
  productId?: string;
  targetPrice: number;
  platform: string;
  triggered: boolean;
  active: boolean;
  createdAt: string;
}

export default function MyAlertsPage() {
  const router = useRouter();
  const [auth, setAuth] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const a = getStoredAuth();
    if (a) {
      setAuth(a);
      setEmail(a.user?.email || '');
    }
  }, []);

  const fetchAlerts = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const data = await api.getMyAlerts(email);
      const all: Alert[] = data.data || [];
      setAlerts(all.filter((a: Alert) => a.active));
    } catch {
      setAlerts([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  useEffect(() => {
    if (auth?.user?.email) {
      setEmail(auth.user.email);
      fetchAlerts();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth]);

  const PLATFORMS: Record<string, string> = {
    amazon: '🛍️ Amazon',
    flipkart: '⭐ Flipkart',
    meesho: '🎀 Meesho',
    myntra: '👗 Myntra',
    '': '🌐 Any',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/account" className="text-gray-400 dark:text-slate-500 hover:text-gray-600 text-sm">← Account</Link>
        </div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-slate-100">🔔 My Price Alerts</h1>
        <p className="text-gray-500 dark:text-slate-400 mt-1">Alerts you've set for price drops on products</p>
      </div>

      {/* Email lookup form */}
      <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 mb-6">
        <form onSubmit={fetchAlerts} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email to see your alerts"
            className="flex-1 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            required
          />
          <button
            type="submit"
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors flex-shrink-0"
          >
            🔍 Find My Alerts
          </button>
        </form>
      </div>

      {/* Results */}
      {loading && (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 dark:bg-slate-800 rounded-xl animate-pulse" />)}
        </div>
      )}

      {!loading && searched && alerts.length === 0 && (
        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-12 text-center">
          <p className="text-4xl mb-3">🔔</p>
          <p className="text-gray-500 dark:text-slate-400 font-medium">No active price alerts found for this email.</p>
          <Link href="/price-alert" className="mt-4 inline-block bg-orange-500 text-white font-bold px-5 py-2 rounded-xl hover:bg-orange-600 transition-colors text-sm">
            Set a Price Alert →
          </Link>
        </div>
      )}

      {!loading && alerts.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-2">{alerts.length} active alert{alerts.length !== 1 ? 's' : ''}</p>
          {alerts.map(alert => (
            <div key={alert.id} className={`bg-white dark:bg-slate-800 border rounded-2xl p-5 ${
              alert.triggered ? 'border-green-200 dark:border-green-800' : 'border-gray-100 dark:border-slate-700'
            }`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {alert.productSlug ? (
                      <Link
                        href={`/product/${alert.productSlug}`}
                        className="font-bold text-gray-900 dark:text-slate-100 hover:text-orange-500 text-sm truncate"
                      >
                        {alert.productName ||
                          alert.productSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      </Link>
                    ) : (
                      <span className="font-bold text-gray-900 dark:text-slate-100 text-sm truncate">
                        {alert.productName || 'Product removed'}
                      </span>
                    )}
                    {alert.triggered && (
                      <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 px-2 py-0.5 rounded-full font-medium flex-shrink-0">✓ Triggered</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-500 dark:text-slate-400">
                    <span>{PLATFORMS[alert.platform] || PLATFORMS['']}</span>
                    {alert.targetPrice > 0 && (
                      <span className="text-orange-600 font-semibold">Target: ₹{alert.targetPrice.toLocaleString('en-IN')}</span>
                    )}
                    <span>Set {new Date(alert.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
                {alert.productSlug && (
                  <Link
                    href={`/product/${alert.productSlug}`}
                    className="flex-shrink-0 text-xs bg-gray-100 dark:bg-slate-700 hover:bg-orange-100 hover:text-orange-600 dark:hover:bg-orange-900/20 text-gray-600 dark:text-slate-300 font-semibold px-3 py-1.5 rounded-lg transition-colors"
                  >
                    View Product →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      <div className="mt-8 bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-bold text-gray-900 dark:text-slate-100 text-sm">Want to track more products?</p>
          <p className="text-gray-500 dark:text-slate-400 text-xs mt-0.5">Set a price drop alert on any product page</p>
        </div>
        <Link href="/price-alert" className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2 rounded-xl text-sm transition-colors flex-shrink-0">
          + New Alert
        </Link>
      </div>
    </div>
  );
}
