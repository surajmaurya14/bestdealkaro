'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { href: '/deals',    label: '🔥 Deals',         highlight: true },
  { href: '/coupons',  label: '🏷️ Coupons',       highlight: false },
  { href: '/cashback', label: '💰 Cashback',       highlight: false },
  { href: '/best',     label: '🏆 Buying Guides',  highlight: false },
  { href: '/stores',   label: '🏪 Stores',         highlight: false },
  { href: '/compare',  label: '⚖️ Compare',        highlight: false },
  { href: '/price-alert', label: '🔔 Alerts',     highlight: false },
  { href: '/referral',    label: '🎁 Refer & Earn', highlight: false },
];

const POPULAR = ['iPhone 16', 'Samsung S24', 'MacBook Air M2', 'Sony WH-1000XM5', 'iPad Air'];

interface Suggestion { type: string; label: string; slug: string; image?: string; }

export default function Navbar() {
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggLoading, setSuggLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) { setSuggestions([]); return; }
    setSuggLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/search/suggestions?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setSuggestions(data.data || []);
    } catch { setSuggestions([]); }
    finally { setSuggLoading(false); }
  }, []);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 280);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setSearchFocused(false);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (slug: string) => {
    router.push(slug);
    setSearch('');
    setSearchFocused(false);
    setSuggestions([]);
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <>
      {/* Top announcement bar */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white text-xs py-1.5 text-center font-medium tracking-wide">
        🎉 New coupons daily — Save up to 80% on Amazon, Flipkart, Meesho &amp; Myntra!
      </div>

      <nav className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center h-16 gap-3">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0 mr-2">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center text-white font-black text-sm shadow">
                BD
              </div>
              <div className="hidden sm:block">
                <span className="font-black text-lg text-gray-900 dark:text-white">BestDeal</span>
                <span className="font-black text-lg text-orange-500">Karo</span>
              </div>
            </Link>

            {/* Search bar */}
            <div className="flex-1 relative">
              <form onSubmit={handleSearch} className="relative">
                <div className="relative flex items-center">
                  <input
                    ref={inputRef}
                    type="search"
                    value={search}
                    onChange={e => handleSearchChange(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                    placeholder="Search products, brands, categories..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all placeholder-gray-400"
                    autoComplete="off"
                  />
                  <span className="absolute left-3 text-gray-400 pointer-events-none">🔍</span>
                  {search && (
                    <button
                      type="button"
                      onClick={() => { setSearch(''); setSuggestions([]); inputRef.current?.focus(); }}
                      className="absolute right-3 text-gray-400 hover:text-gray-600"
                    >✕</button>
                  )}
                </div>
              </form>

              {/* Suggestions dropdown */}
              {searchFocused && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-100 dark:border-slate-700 overflow-hidden z-50">
                  {/* Suggestions from API */}
                  {suggestions.length > 0 && (
                    <div>
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          type="button"
                          onMouseDown={() => handleSuggestionClick(s.slug)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-700 text-left transition-colors"
                        >
                          {s.image ? (
                            <div className="w-8 h-8 flex-shrink-0 relative rounded overflow-hidden bg-gray-100">
                              <Image src={s.image} alt="" fill className="object-contain p-0.5" sizes="32px" />
                            </div>
                          ) : (
                            <span className="w-8 h-8 flex-shrink-0 flex items-center justify-center text-lg">🔍</span>
                          )}
                          <span className="text-sm text-gray-800 dark:text-slate-200 truncate">{s.label}</span>
                          <span className="ml-auto text-xs text-gray-400 flex-shrink-0">{s.type}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {/* Popular searches when no query */}
                  {search.length < 2 && (
                    <div className="p-3">
                      <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 mb-2 px-1">POPULAR SEARCHES</p>
                      <div className="flex flex-wrap gap-2">
                        {POPULAR.map(term => (
                          <button
                            key={term}
                            type="button"
                            onMouseDown={() => { router.push(`/search?q=${encodeURIComponent(term)}`); setSearchFocused(false); }}
                            className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 px-3 py-1.5 rounded-full hover:bg-orange-100 hover:text-orange-600 transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {suggLoading && (
                    <div className="px-4 py-3 text-sm text-gray-400 text-center">Searching...</div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Theme + Login + Mobile toggle */}
            <div className="flex items-center gap-2 ml-2 flex-shrink-0">
              <ThemeToggle />
              <Link
                href="/wishlist"
                className="hidden md:flex items-center gap-1 text-gray-600 dark:text-slate-300 hover:text-orange-500 transition-colors text-xl"
                title="Wishlist"
              >❤️</Link>
              <Link
                href="/account"
                className="hidden md:flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
              >
                👤 Login
              </Link>
              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden text-gray-700 dark:text-slate-300 hover:text-orange-500 p-1"
                aria-label="Toggle menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileOpen
                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  }
                </svg>
              </button>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5 pb-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive(item.href)
                    ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                    : item.highlight
                    ? 'text-orange-500 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                    : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/blog" className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${isActive('/blog') ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'}`}>
              📝 Blog
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-700 py-2 px-4 space-y-0.5 animate-fade-in">
            {[...NAV_ITEMS, { href: '/blog', label: '📝 Blog', highlight: false }, { href: '/wishlist', label: '❤️ Wishlist', highlight: false }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                    : 'text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/account"
              className="block w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 px-4 rounded-lg transition-colors mt-2"
            >
              👤 Login / Sign Up
            </Link>
          </div>
        )}
      </nav>
    </>
  );
}
