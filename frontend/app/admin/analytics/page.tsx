'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { DashboardStats } from '@/types';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [clickData, setClickData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [subSearch, setSubSearch] = useState('');

  useEffect(() => {
    Promise.all([
      api.adminDashboard(),
      api.adminListSubscribers({ page: 1, limit: 100 }),
      api.adminClickAnalytics(),
    ]).then(([s, sub, clicks]) => {
      setStats(s);
      setSubscribers(sub.data || []);
      setClickData(clicks);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading analytics...</div>;
  if (!stats) return null;

  const totalPlatformClicks = stats.clicksByPlatform?.reduce((sum, p) => sum + p.clicks, 0) || 0;
  const filteredSubs = subscribers.filter(s => !subSearch || s.email?.toLowerCase().includes(subSearch.toLowerCase()));

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-8">📊 Analytics</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Clicks', value: stats.totalClicks, icon: '🖱️', color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' },
          { label: 'Subscribers', value: stats.subscribers, icon: '📧', color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800' },
          { label: 'Price Alerts', value: (stats as any).totalPriceAlerts || 0, icon: '🔔', color: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' },
          { label: 'Active Products', value: stats.activeProducts, icon: '📦', color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' },
          { label: 'SEO Pages', value: stats.totalSeoPages, icon: '📋', color: 'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800' },
          { label: 'Coupons', value: (stats as any).totalCoupons || 0, icon: '🏷️', color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' },
          { label: 'Blog Posts', value: (stats as any).totalBlogPosts || 0, icon: '📝', color: 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800' },
          { label: 'Categories', value: stats.totalCategories, icon: '🗂️', color: 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800' },
        ].map(card => (
          <div key={card.label} className={`${card.color} border rounded-xl p-5`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{card.icon}</span>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-slate-100">{(card.value || 0).toLocaleString()}</p>
            <p className="text-gray-500 dark:text-slate-400 text-sm">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Clicks by Platform */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border dark:border-slate-700 p-6">
          <h2 className="font-bold text-gray-900 dark:text-slate-100 mb-4">Clicks by Platform (Last 30 days)</h2>
          {stats.clicksByPlatform?.length > 0 ? (
            <div className="space-y-3">
              {stats.clicksByPlatform.map(p => {
                const pct = totalPlatformClicks > 0 ? Math.round((p.clicks / totalPlatformClicks) * 100) : 0;
                const colors: Record<string, string> = { amazon: 'bg-yellow-400', flipkart: 'bg-blue-500', meesho: 'bg-pink-500', myntra: 'bg-red-500' };
                return (
                  <div key={p.platform}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium capitalize text-gray-800 dark:text-slate-200">{p.platform}</span>
                      <span className="text-gray-500 dark:text-slate-400">{p.clicks.toLocaleString()} clicks ({pct}%)</span>
                    </div>
                    <div className="h-3 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${colors[p.platform] || 'bg-gray-400'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No clicks recorded yet</p>
          )}
        </div>

        {/* Top Products */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border dark:border-slate-700 p-6">
          <h2 className="font-bold text-gray-900 dark:text-slate-100 mb-4">🔥 Top Clicked Products</h2>
          {stats.topProducts?.length > 0 ? (
            <div className="space-y-2">
              {stats.topProducts.map((p, i) => (
                <div key={p.productId} className="flex items-center gap-3 py-2 border-b last:border-0 dark:border-slate-700">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-gray-100 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                    {i + 1}
                  </span>
                  <span className="text-sm text-gray-800 dark:text-slate-200 flex-1 truncate">{p.productName || 'Unknown'}</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-slate-300 flex-shrink-0">{p.clicks.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No data yet</p>
          )}
        </div>
      </div>

      {/* Subscribers Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="font-bold text-gray-900 dark:text-slate-100">📧 Email Subscribers ({subscribers.length.toLocaleString()})</h2>
          <input
            type="text"
            value={subSearch}
            onChange={e => setSubSearch(e.target.value)}
            placeholder="Search by email..."
            className="border border-gray-200 dark:border-slate-600 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-orange-400 w-56"
          />
        </div>
        {filteredSubs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-slate-700">
                  <th className="text-left py-2 text-gray-500 dark:text-slate-400 font-medium">#</th>
                  <th className="text-left py-2 text-gray-500 dark:text-slate-400 font-medium">Email</th>
                  <th className="text-left py-2 text-gray-500 dark:text-slate-400 font-medium">Status</th>
                  <th className="text-left py-2 text-gray-500 dark:text-slate-400 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubs.slice(0, 100).map((s, i) => (
                  <tr key={s.id || i} className="border-b last:border-0 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="py-2 text-gray-400 dark:text-slate-500">{i + 1}</td>
                    <td className="py-2 text-gray-800 dark:text-slate-200">{s.email}</td>
                    <td className="py-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.active !== false ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-500'}`}>
                        {s.active !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-2 text-gray-500 dark:text-slate-400">
                      {s.subscribedAt ? new Date(s.subscribedAt).toLocaleDateString('en-IN') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredSubs.length > 100 && (
              <p className="text-xs text-gray-400 mt-2 text-center">Showing 100 of {filteredSubs.length} subscribers</p>
            )}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No subscribers yet</p>
        )}
      </div>
    </div>
  );
}
