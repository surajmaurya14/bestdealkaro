'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'production') {
      console.error('App error:', error);
    }
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-8 text-center shadow-sm">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-xl font-black text-gray-900 dark:text-slate-100 mb-2">
          Something went wrong
        </h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">
          We hit an unexpected snag loading this page. Try again, or head home — your saved
          deals and alerts are safe.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <button
            onClick={() => reset()}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors"
          >
            Try again
          </button>
          <Link
            href="/"
            className="border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300 font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            Go home
          </Link>
        </div>
        {error.digest && (
          <p className="mt-4 text-xs text-gray-400 dark:text-slate-500">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
