'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function UnsubscribeContent() {
  const params = useSearchParams();
  const email = params.get('email') || '';
  const token = params.get('token') || '';
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!email || !token) {
      setStatus('error');
      setMessage('This unsubscribe link is incomplete. Please use the link from your email.');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    const base = process.env.NEXT_PUBLIC_API_URL || '';
    const url = `${base}/api/v1/unsubscribe?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
    fetch(url, { method: 'POST' })
      .then(async (res) => {
        if (cancelled) return;
        if (res.ok) {
          setStatus('success');
          setMessage('You have been unsubscribed. We won\'t send you any more emails.');
        } else {
          const data = await res.json().catch(() => ({}));
          setStatus('error');
          setMessage(data.error || 'Could not unsubscribe — the link may be invalid or expired.');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setStatus('error');
        setMessage('Network error — please try again in a moment.');
      });
    return () => { cancelled = true; };
  }, [email, token]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-8 text-center shadow-sm">
        <div className="text-5xl mb-4">
          {status === 'loading' && '⏳'}
          {status === 'success' && '✅'}
          {status === 'error' && '⚠️'}
          {status === 'idle' && '📧'}
        </div>
        <h1 className="text-xl font-black text-gray-900 dark:text-slate-100 mb-2">
          {status === 'loading' && 'Unsubscribing…'}
          {status === 'success' && 'Unsubscribed'}
          {status === 'error' && 'Something went wrong'}
          {status === 'idle' && 'Confirming…'}
        </h1>
        {email && (
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-4 break-all">{email}</p>
        )}
        <p className="text-sm text-gray-600 dark:text-slate-400 mb-6">{message || 'Please wait…'}</p>
        <Link
          href="/"
          className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={<div className="min-h-[40vh] flex items-center justify-center text-gray-400">Loading…</div>}>
      <UnsubscribeContent />
    </Suspense>
  );
}
