'use client';

import Link from 'next/link';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-7xl mb-6">📡</div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-slate-100 mb-3">You're Offline</h1>
        <p className="text-gray-500 dark:text-slate-400 text-lg mb-8">
          No internet connection. Check your connection and try again.
        </p>
        <div className="space-y-3">
          <button
            onClick={() => typeof window !== 'undefined' && window.location.reload()}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-3 px-6 rounded-xl transition-colors"
          >
            🔄 Try Again
          </button>
          <Link href="/" className="block w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 font-semibold py-3 px-6 rounded-xl hover:border-orange-300 transition-colors">
            🏠 Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
