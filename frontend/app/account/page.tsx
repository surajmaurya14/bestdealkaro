'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getStoredAuth, clearStoredAuth, setStoredAuth } from '@/lib/auth';
import { useWishlist } from '@/components/ui/WishlistButton';
import api from '@/lib/api';

export default function AccountPage() {
  const router = useRouter();
  const [auth, setAuth] = useState<{ user: any; token: string } | null>(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const { count } = useWishlist();

  useEffect(() => {
    const a = getStoredAuth();
    if (!a) { router.push('/login?redirect=/account'); return; }
    setAuth(a);
    // Refresh user details from the server so wallet/referral fields stay current.
    api.me()
      .then((data) => {
        if (data?.user) {
          setStoredAuth(a.token, data.user);
          setAuth({ token: a.token, user: data.user });
        }
      })
      .catch(() => {/* keep cached profile on transient errors */});
  }, [router]);

  useEffect(() => { setWishlistCount(count); }, [count]);

  const handleLogout = () => {
    clearStoredAuth();
    router.push('/');
  };

  if (!auth) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="skeleton w-96 h-64 rounded-2xl" />
      </div>
    );
  }

  const user = auth.user || {};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl font-black">
                {user.name?.[0]?.toUpperCase() || '👤'}
              </div>
              <div>
                <h1 className="text-2xl font-black">{user.name || 'My Account'}</h1>
                <p className="text-orange-100 text-sm">{user.email}</p>
                <span className="inline-block mt-1 bg-white/20 text-xs font-bold px-2 py-0.5 rounded-full capitalize">
                  {user.role || 'member'}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="bg-white/20 hover:bg-white/30 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: '❤️', label: 'Wishlist Items', value: wishlistCount },
            { icon: '💰', label: 'Wallet Balance', value: `₹${(user.walletBalance ?? 0).toLocaleString('en-IN')}` },
            { icon: '⏳', label: 'Pending Cashback', value: `₹${(user.pendingCashback ?? 0).toLocaleString('en-IN')}` },
            { icon: '🏆', label: 'Total Earned', value: `₹${(user.totalEarned ?? 0).toLocaleString('en-IN')}` },
          ].map(stat => (
            <div key={stat.label} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 text-center">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-xl font-black text-gray-900 dark:text-slate-100">{stat.value}</div>
              <div className="text-xs text-gray-500 dark:text-slate-400">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: '❤️', title: 'My Wishlist', desc: `${wishlistCount} saved products`, href: '/wishlist', color: 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800' },
            { icon: '🔔', title: 'Price Alerts', desc: 'Track price drops', href: '/price-alert', color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800' },
            { icon: '🏷️', title: 'Coupons', desc: 'Browse active deals', href: '/coupons', color: 'bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800' },
            { icon: '⚖️', title: 'Compare Products', desc: 'Side-by-side comparison', href: '/compare', color: 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800' },
            { icon: '🎁', title: 'Refer Friends', desc: 'Share BestDealKaro & help friends save', href: '/referral', color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800' },
            { icon: '📋', title: 'My Price Alerts', desc: 'View & manage your alerts', href: '/my-alerts', color: 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-100 dark:border-cyan-800' },
          ].map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`${item.color} border rounded-2xl p-5 flex items-center gap-4 hover:shadow-md transition-all group`}
            >
              <div className="text-3xl">{item.icon}</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-slate-100 group-hover:text-orange-600">{item.title}</p>
                <p className="text-sm text-gray-500 dark:text-slate-400">{item.desc}</p>
              </div>
              <span className="ml-auto text-gray-400 group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          ))}
        </div>

        {/* Admin link if applicable */}
        {user.role === 'admin' && (
          <div className="mt-4">
            <Link
              href="/admin"
              className="flex items-center gap-3 bg-gray-900 dark:bg-slate-950 text-white rounded-2xl p-5 hover:bg-gray-800 transition-colors"
            >
              <span className="text-2xl">⚙️</span>
              <div>
                <p className="font-bold">Admin Panel</p>
                <p className="text-sm text-gray-400">Manage products, coupons & analytics</p>
              </div>
              <span className="ml-auto">→</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
