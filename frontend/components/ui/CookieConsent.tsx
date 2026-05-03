'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('bdk-cookies-accepted');
    if (!accepted) {
      // Slight delay so it doesn't flash on first paint
      const t = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  const accept = () => {
    localStorage.setItem('bdk-cookies-accepted', '1');
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem('bdk-cookies-accepted', '0');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9998] p-4 animate-fade-in">
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-2xl shadow-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="text-2xl flex-shrink-0">🍪</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-1">
            We use cookies to improve your experience
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            We use cookies to personalise content, analyse traffic and serve relevant ads. By clicking "Accept", you agree to our{' '}
            <Link href="/privacy" className="text-orange-500 hover:underline">Privacy Policy</Link>.
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
          <button
            onClick={decline}
            className="flex-1 sm:flex-none text-xs font-semibold text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="flex-1 sm:flex-none text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-5 py-2 transition-colors"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
