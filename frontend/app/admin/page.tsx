'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { DashboardStats } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.adminDashboard().then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Active Products', value: stats?.activeProducts ?? '—', icon: '📦', href: '/admin/products', color: 'blue' },
    { label: 'Categories', value: stats?.totalCategories ?? '—', icon: '🗂️', href: '/admin/categories', color: 'green' },
    { label: 'SEO Pages', value: stats?.totalSeoPages ?? '—', icon: '📋', href: '/admin/seo-pages', color: 'purple' },
    { label: 'Total Clicks', value: stats?.totalClicks ?? '—', icon: '🖱️', href: '/admin/analytics', color: 'orange' },
    { label: 'Subscribers', value: stats?.subscribers ?? '—', icon: '📧', href: '/admin/analytics', color: 'pink' },
    { label: 'Coupons', value: stats?.totalCoupons ?? '—', icon: '🏷️', href: '/admin/coupons', color: 'yellow' },
    { label: 'Blog Posts', value: stats?.totalBlogPosts ?? '—', icon: '📝', href: '/admin/blog', color: 'teal' },
    { label: 'Price Alerts', value: stats?.totalPriceAlerts ?? '—', icon: '🔔', href: '/admin/analytics', color: 'red' },
  ];

  const colorMap: Record<string, string> = {
    blue: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/30 border-blue-200 dark:border-blue-800',
    green: 'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/30 border-green-200 dark:border-green-800',
    purple: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-900/30 border-purple-200 dark:border-purple-800',
    orange: 'from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-900/30 border-orange-200 dark:border-orange-800',
    pink: 'from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-900/30 border-pink-200 dark:border-pink-800',
    yellow: 'from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800',
    teal: 'from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-900/30 border-teal-200 dark:border-teal-800',
    red: 'from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-900/30 border-red-200 dark:border-red-800',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Dashboard</h1>
        <span className="text-sm text-gray-500 dark:text-slate-400">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-5 border animate-pulse h-24" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className={`bg-gradient-to-br ${colorMap[card.color]} border rounded-xl p-5 flex items-center gap-4 hover:shadow-md transition-all`}
            >
              <span className="text-3xl">{card.icon}</span>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">
                  {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
                </p>
                <p className="text-gray-600 dark:text-slate-400 text-xs font-medium">{card.label}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Clicks */}
        {stats?.topProducts && stats.topProducts.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border p-6">
            <h2 className="font-bold text-gray-900 dark:text-slate-100 mb-4">🔥 Top Clicked Products (Last 30 Days)</h2>
            <div className="space-y-2">
              {stats.topProducts.slice(0, 5).map((p, i) => (
                <div key={p.productId} className="flex items-center justify-between py-2 border-b last:border-b-0 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                    <span className="text-sm font-medium text-gray-800 dark:text-slate-200 truncate max-w-48">{p.productName || 'Unknown'}</span>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-slate-400 flex-shrink-0 ml-2">{p.clicks} clicks</span>
                </div>
              ))}
            </div>
            <Link href="/admin/analytics" className="text-sm text-blue-600 hover:underline mt-3 inline-block">
              View full analytics →
            </Link>
          </div>
        )}

        {/* Platform breakdown */}
        {stats?.clicksByPlatform && stats.clicksByPlatform.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border p-6">
            <h2 className="font-bold text-gray-900 dark:text-slate-100 mb-4">📊 Clicks by Platform (Last 30 Days)</h2>
            {(() => {
              const total = stats.clicksByPlatform.reduce((s, p) => s + p.clicks, 0);
              const colors: Record<string, string> = { amazon: 'bg-yellow-400', flipkart: 'bg-blue-500', meesho: 'bg-pink-500', myntra: 'bg-red-500' };
              return (
                <div className="space-y-3">
                  {stats.clicksByPlatform.map(p => {
                    const pct = total > 0 ? Math.round((p.clicks / total) * 100) : 0;
                    return (
                      <div key={p.platform}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium capitalize text-gray-800 dark:text-slate-200">{p.platform}</span>
                          <span className="text-gray-500 dark:text-slate-400">{p.clicks} ({pct}%)</span>
                        </div>
                        <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${colors[p.platform] || 'bg-gray-400'}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border dark:border-slate-700">
        <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-slate-100">⚡ Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/products/new" className="btn-primary">+ Add Product</Link>
          <Link href="/admin/seo-pages" className="btn-secondary">+ Create SEO Page</Link>
          <Link href="/admin/coupons" className="btn-secondary">+ Add Coupon</Link>
          <Link href="/admin/blog" className="btn-secondary">+ Write Blog Post</Link>
          <Link href="/admin/convert" className="btn-secondary">🔗 Convert URL</Link>
          <Link href="/admin/categories" className="btn-secondary">📂 Manage Categories</Link>
          <Link href="/best" target="_blank" className="btn-secondary">👁 View SEO Pages</Link>
        </div>
      </div>
    </div>
  );
}
