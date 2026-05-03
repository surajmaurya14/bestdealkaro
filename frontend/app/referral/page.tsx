'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredAuth } from '@/lib/auth';

export default function ReferralPage() {
  const router = useRouter();
  const [auth, setAuth] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const a = getStoredAuth();
    if (!a) { router.push('/login?redirect=/referral'); return; }
    setAuth(a);
  }, [router]);

  const referralCode = auth?.user?.referralCode || '';
  const referralLink = typeof window !== 'undefined'
    ? `${window.location.origin}/login?ref=${referralCode}`
    : `https://bestdealkaro.com/login?ref=${referralCode}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const shareLink = async () => {
    if (navigator.share) {
      await navigator.share({
        title: 'Join BestDealKaro — Get Exclusive Deals!',
        text: 'I use BestDealKaro to compare prices and find the best deals on Amazon, Flipkart, Meesho & Myntra. Join using my link!',
        url: referralLink,
      });
    } else {
      copyLink();
    }
  };

  const HOW_IT_WORKS = [
    { icon: '🔗', title: 'Share Your Link', desc: 'Share your unique referral link with friends and family.' },
    { icon: '👤', title: 'Friend Signs Up', desc: 'Your friend creates a free account using your referral link.' },
    { icon: '🛒', title: 'They Shop & Save', desc: 'Your friend uses BestDealKaro to find coupons and deals.' },
    { icon: '🎉', title: 'Both Benefit', desc: 'You both get access to exclusive deals and early alerts.' },
  ];

  const SHARE_OPTIONS = [
    {
      label: 'WhatsApp',
      icon: '💬',
      color: 'bg-green-500 hover:bg-green-600',
      href: `https://wa.me/?text=${encodeURIComponent(`🔥 I use BestDealKaro to save money on every online purchase! Compare prices, find coupons & get deals on Amazon, Flipkart, Meesho & Myntra. Join free: ${referralLink}`)}`,
    },
    {
      label: 'Telegram',
      icon: '✈️',
      color: 'bg-blue-500 hover:bg-blue-600',
      href: `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Join BestDealKaro — India\'s smartest deals platform!')}`,
    },
    {
      label: 'Twitter / X',
      icon: '🐦',
      color: 'bg-black hover:bg-gray-800',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`🔥 Save money on every online purchase with @BestDealKaro! Compare prices across Amazon, Flipkart, Meesho & Myntra. Join free: ${referralLink}`)}`,
    },
    {
      label: 'Email',
      icon: '📧',
      color: 'bg-gray-600 hover:bg-gray-700',
      href: `mailto:?subject=${encodeURIComponent('Save Money with BestDealKaro!')}&body=${encodeURIComponent(`Hey!\n\nI've been using BestDealKaro to find the best deals and coupons in India. It compares prices across Amazon, Flipkart, Meesho and Myntra — and it's totally free!\n\nJoin using my link: ${referralLink}\n\nHope you enjoy it!`)}`,
    },
  ];

  if (!auth) {
    return <div className="min-h-screen flex items-center justify-center"><div className="skeleton w-96 h-64 rounded-2xl" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-8 md:p-12 text-white text-center mb-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full -translate-x-1/4 translate-y-1/4" />
        </div>
        <div className="relative">
          <div className="text-6xl mb-4">🎁</div>
          <h1 className="text-3xl md:text-4xl font-black mb-3">Invite Friends, Save Together!</h1>
          <p className="text-orange-100 text-lg max-w-xl mx-auto">
            Share BestDealKaro with your friends and help them save money on every online purchase.
          </p>
        </div>
      </div>

      {/* Referral Code Card */}
      {referralCode && (
        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 mb-8 shadow-sm">
          <h2 className="text-lg font-black text-gray-900 dark:text-slate-100 mb-4">🔗 Your Referral Link</h2>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex-1 flex items-center bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 overflow-hidden">
              <span className="text-sm text-gray-600 dark:text-slate-400 truncate">{referralLink}</span>
            </div>
            <button
              onClick={copyLink}
              className={`flex-shrink-0 flex items-center gap-2 font-bold px-5 py-3 rounded-xl transition-all text-sm ${
                copied
                  ? 'bg-green-500 text-white'
                  : 'bg-orange-500 hover:bg-orange-600 text-white'
              }`}
            >
              {copied ? '✓ Copied!' : '📋 Copy Link'}
            </button>
          </div>

          <div className="flex items-center gap-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4">
            <div className="text-3xl">🏷️</div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">Your referral code</p>
              <p className="text-2xl font-black text-orange-600 tracking-wider">{referralCode}</p>
            </div>
          </div>
        </div>
      )}

      {/* Share Options */}
      <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-black text-gray-900 dark:text-slate-100 mb-4">📤 Share Via</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {SHARE_OPTIONS.map(opt => (
            <a
              key={opt.label}
              href={opt.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${opt.color} text-white font-bold text-sm py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-center`}
            >
              <span className="text-lg">{opt.icon}</span>
              <span>{opt.label}</span>
            </a>
          ))}
        </div>
        <button
          onClick={shareLink}
          className="w-full border-2 border-dashed border-orange-300 dark:border-orange-700 text-orange-600 dark:text-orange-400 font-bold py-3 px-4 rounded-xl hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors text-sm flex items-center justify-center gap-2"
        >
          📱 Share via Device (WhatsApp, Instagram, etc.)
        </button>
      </div>

      {/* How it works */}
      <div className="mb-8">
        <h2 className="text-xl font-black text-gray-900 dark:text-slate-100 mb-5">⚡ How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {HOW_IT_WORKS.map((step, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-5 text-center">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">{step.icon}</div>
              <div className="w-6 h-6 bg-orange-500 text-white text-xs font-black rounded-full flex items-center justify-center mx-auto mb-2">{i + 1}</div>
              <p className="font-bold text-gray-900 dark:text-slate-100 text-sm mb-1">{step.title}</p>
              <p className="text-xs text-gray-500 dark:text-slate-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Why share */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-100 dark:border-green-800 rounded-2xl p-6">
        <h2 className="text-lg font-black text-gray-900 dark:text-slate-100 mb-4">💚 Why Share BestDealKaro?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: '🆓', title: '100% Free', desc: 'No cost, no subscription. BestDealKaro is completely free for everyone.' },
            { icon: '💰', title: 'Real Savings', desc: 'Users save thousands of rupees every month using our coupons & price comparison.' },
            { icon: '🔒', title: 'No Spam', desc: 'We never spam. Users only get alerts they specifically signed up for.' },
          ].map(item => (
            <div key={item.title} className="flex gap-3">
              <span className="text-2xl flex-shrink-0">{item.icon}</span>
              <div>
                <p className="font-bold text-gray-900 dark:text-slate-100 text-sm">{item.title}</p>
                <p className="text-xs text-gray-500 dark:text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
