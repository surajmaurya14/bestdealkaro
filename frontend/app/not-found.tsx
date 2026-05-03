import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Not Found | BestDealKaro',
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="text-8xl mb-6">🔍</div>
        <h1 className="text-5xl font-black text-gray-900 dark:text-slate-100 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-700 dark:text-slate-300 mb-3">Page Not Found</h2>
        <p className="text-gray-500 dark:text-slate-400 mb-8 text-lg">
          Oops! This deal has expired or the page has moved. Let's find you something better.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-primary text-base px-8 py-3">
            🏠 Go Home
          </Link>
          <Link href="/deals" className="btn-secondary text-base px-8 py-3">
            🔥 View Deals
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          {[
            { href: '/coupons', label: '🏷️ Coupons' },
            { href: '/compare', label: '⚖️ Compare' },
            { href: '/best', label: '🏆 Guides' },
            { href: '/stores', label: '🏪 Stores' },
          ].map(l => (
            <Link
              key={l.href}
              href={l.href}
              className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl px-3 py-2.5 text-gray-600 dark:text-slate-300 hover:text-orange-500 hover:border-orange-300 transition-colors font-medium"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
