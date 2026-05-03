'use client';

import { useState } from 'react';

interface Props {
  url?: string;
  title?: string;
  text?: string;
  className?: string;
}

export default function ShareButton({ url, title = 'Check this deal!', text = 'Found this amazing deal!', className = '' }: Props) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {}
    }
    setOpen(true);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => { setCopied(false); setOpen(false); }, 2000);
  };

  const SHARE_OPTIONS = [
    {
      label: 'WhatsApp',
      icon: '💬',
      color: '#25D366',
      href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${shareUrl}`)}`,
    },
    {
      label: 'Telegram',
      icon: '✈️',
      color: '#0088cc',
      href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`,
    },
    {
      label: 'Twitter / X',
      icon: '🐦',
      color: '#1DA1F2',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      label: 'Facebook',
      icon: '📘',
      color: '#1877F2',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    },
  ];

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={share}
        className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-orange-600 border border-gray-200 dark:border-slate-600 hover:border-orange-300 rounded-xl px-3 py-2 transition-all hover:bg-orange-50 dark:hover:bg-orange-900/20 dark:text-slate-300"
      >
        <span>📤</span> Share
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-xl dark:shadow-slate-900/50 z-50 overflow-hidden">
            <p className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wide px-4 pt-3 pb-2">Share this deal</p>
            {SHARE_OPTIONS.map(opt => (
              <a
                key={opt.label}
                href={opt.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-sm text-gray-700 dark:text-slate-200 font-medium"
              >
                <span className="text-lg">{opt.icon}</span>
                {opt.label}
              </a>
            ))}
            <div className="border-t mx-3 my-1" />
            <button
              onClick={copy}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-sm text-gray-700 dark:text-slate-200 font-medium"
            >
              <span>{copied ? '✅' : '🔗'}</span>
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
