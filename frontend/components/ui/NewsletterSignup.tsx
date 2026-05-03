'use client';

import { useState } from 'react';
import api from '@/lib/api';

export default function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      await api.subscribe(email);
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  if (compact) {
    return (
      <div className="bg-blue-600 rounded-xl p-5 text-white">
        <h3 className="font-bold mb-1">🔔 Price Drop Alerts</h3>
        <p className="text-blue-100 text-sm mb-3">Get notified when prices drop</p>
        {status === 'success' ? (
          <p className="text-green-300 text-sm font-medium">✅ Subscribed!</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Your email"
              required
              className="flex-1 bg-white/20 text-white placeholder-blue-200 border border-white/30 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="bg-white text-blue-600 font-bold px-4 py-2 rounded-lg text-sm hover:bg-blue-50 transition-colors"
            >
              {status === 'loading' ? '...' : '→'}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border p-5">
      <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-1">🔔 Get Deal Alerts</h3>
      <p className="text-gray-500 dark:text-slate-400 text-sm mb-4">Price drops, exclusive deals, new buying guides</p>
      {status === 'success' ? (
        <div className="text-center py-2">
          <p className="text-green-600 font-semibold">✅ You're subscribed!</p>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">We'll notify you of the best deals.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {status === 'error' && <p className="text-red-500 text-xs">Something went wrong. Try again.</p>}
          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {status === 'loading' ? 'Subscribing...' : '🔔 Subscribe — It\'s Free'}
          </button>
        </form>
      )}
      <p className="text-xs text-gray-400 text-center mt-3">No spam. Unsubscribe anytime.</p>
    </div>
  );
}
