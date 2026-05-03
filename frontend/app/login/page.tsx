'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { setStoredAuth } from '@/lib/auth';
import api from '@/lib/api';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const redirect = searchParams.get('redirect') || '/account';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let data: any;
      if (mode === 'login') {
        data = await api.login(form.email, form.password);
      } else {
        // Pull referral code from URL (?ref=XXXX) if user came via shared link
        const refFromUrl = searchParams.get('ref') || '';
        const ref = form.referralCode.trim() || refFromUrl;
        data = await api.register(form.name, form.email, form.password, ref);
      }
      setStoredAuth(data.token, data.user);
      router.push(redirect);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white font-black text-sm">BD</div>
            <span className="text-2xl font-black text-gray-900 dark:text-slate-100">BestDeal<span className="text-orange-500">Karo</span></span>
          </Link>
          <p className="text-gray-500 dark:text-slate-400 mt-2 text-sm">India's Smartest Deals & Cashback Platform</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <div className="flex">
            <button onClick={() => setMode('login')} className={`flex-1 py-4 text-sm font-bold transition-all ${mode === 'login' ? 'bg-orange-500 text-white' : 'bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-slate-400 hover:bg-gray-100'}`}>Sign In</button>
            <button onClick={() => setMode('register')} className={`flex-1 py-4 text-sm font-bold transition-all ${mode === 'register' ? 'bg-orange-500 text-white' : 'bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-slate-400 hover:bg-gray-100'}`}>Create Account</button>
          </div>

          <div className="p-8">
            {mode === 'register' && (
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4 mb-6">
                <p className="text-orange-800 dark:text-orange-300 text-sm font-semibold">🎁 Join & Get Exclusive Deal Alerts!</p>
                <p className="text-orange-700 dark:text-orange-400 text-xs mt-1">Plus track wishlists and set price drop alerts.</p>
              </div>
            )}

            {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl p-3 mb-5 text-sm">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Full Name</label>
                  <input type="text" required placeholder="Enter your name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input type="email" required placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Password</label>
                <input type="password" required placeholder={mode === 'login' ? 'Your password' : 'Min 6 characters'} minLength={6} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              {mode === 'register' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Referral Code <span className="text-gray-400 font-normal">(optional)</span></label>
                  <input type="text" placeholder="Enter referral code" value={form.referralCode} onChange={e => setForm(f => ({ ...f, referralCode: e.target.value }))} className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
              )}
              <button type="submit" disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-black py-3.5 rounded-xl transition-colors shadow-lg shadow-orange-200 dark:shadow-none mt-2">
                {loading ? 'Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Free Account →'}
              </button>
            </form>

            {mode === 'login' && (
              <p className="text-center mt-5 text-xs text-gray-500 dark:text-slate-400">
                Don't have an account?{' '}
                <button onClick={() => setMode('register')} className="text-orange-500 font-semibold hover:underline">Join for free</button>
              </p>
            )}
          </div>
        </div>

        <p className="text-center mt-6 text-xs text-gray-400 dark:text-slate-500">
          By continuing you agree to our{' '}
          <Link href="/terms" className="underline">Terms</Link> &{' '}
          <Link href="/privacy" className="underline">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="skeleton w-96 h-96 rounded-2xl" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
