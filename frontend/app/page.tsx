import { Metadata } from 'next';
import Link from 'next/link';
import ProductCard from '@/components/ui/ProductCard';
import CategoryCard from '@/components/ui/CategoryCard';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import DealTicker from '@/components/ui/DealTicker';
import DealCountdown from '@/components/ui/DealCountdown';
import TrendingDealsSection from '@/components/ui/TrendingDealsSection';
import AppDownloadBanner from '@/components/ui/AppDownloadBanner';
import HeroBannerCarousel from '@/components/ui/HeroBannerCarousel';
import RecentlyViewed from '@/components/ui/RecentlyViewed';
import { Product, Category, SEOPage } from '@/types';

export const metadata: Metadata = {
  title: 'BestDealKaro — Coupons, Cashback & Best Prices in India',
  description:
    "India's #1 cashback & deals platform. Exclusive coupons, promo codes, compare prices across Amazon, Flipkart, Meesho & Myntra. Save more on every purchase.",
};

async function fetchSSR<T>(path: string, revalidate = 60): Promise<T> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1${path}`, { next: { revalidate } });
    if (!res.ok) return [] as T;
    const data = await res.json();
    return (data.data ?? data) as T;
  } catch {
    return [] as T;
  }
}

const CATEGORY_ICONS: Record<string, string> = {
  laptops: '💻', mobiles: '📱', tablets: '📲', headphones: '🎧',
  'smart-tvs': '📺', cameras: '📷', wearables: '⌚', speakers: '🔊',
  gaming: '🎮', fashion: '👗',
};

const TICKER_ITEMS = [
  '🔥 iPhone 16 — New lowest price on Flipkart!',
  '⚡ Lightning Deal: Samsung S24 at ₹69,999',
  '🎧 Sony WH-1000XM5 — 30% OFF on Amazon',
  '💻 MacBook Air M2 — Best deal of the day',
  '👟 Nike Running Shoes — Flat 40% OFF on Myntra',
  '📺 LG 55" OLED TV — ₹10,000 instant discount',
  '⌚ Apple Watch SE 2024 — Limited stock at Flipkart',
  '🎮 PlayStation 5 — Back in stock at best price!',
];

const STORES = [
  { name: 'Amazon', logo: '🛍️', color: '#FF9900', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-100 dark:border-orange-800', deals: '25,000+', cashback: 'Up to 9%', href: '/stores/amazon' },
  { name: 'Flipkart', logo: '⭐', color: '#2874F0', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-100 dark:border-blue-800', deals: '18,000+', cashback: 'Up to 10%', href: '/stores/flipkart' },
  { name: 'Meesho', logo: '🎀', color: '#F43397', bg: 'bg-pink-50 dark:bg-pink-900/20', border: 'border-pink-100 dark:border-pink-800', deals: '12,000+', cashback: 'Up to 15%', href: '/stores/meesho' },
  { name: 'Myntra', logo: '👗', color: '#FF3E6C', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-100 dark:border-red-800', deals: '8,000+', cashback: 'Up to 8%', href: '/stores/myntra' },
];

const CASHBACK_HIGHLIGHTS = [
  { icon: '🛍️', store: 'Amazon', cb: 'Up to 9%' },
  { icon: '⭐', store: 'Flipkart', cb: 'Up to 10%' },
  { icon: '🎀', store: 'Meesho', cb: 'Up to 15%' },
  { icon: '👗', store: 'Myntra', cb: 'Up to 8%' },
  { icon: '💄', store: 'Nykaa', cb: 'Up to 12%' },
  { icon: '🏷️', store: 'Ajio', cb: 'Up to 6%' },
];

const DEFAULT_CATEGORIES = [
  {slug:'mobiles', icon:'📱', name:'Mobiles'},
  {slug:'laptops', icon:'💻', name:'Laptops'},
  {slug:'headphones', icon:'🎧', name:'Audio'},
  {slug:'smart-tvs', icon:'📺', name:'Smart TVs'},
  {slug:'wearables', icon:'⌚', name:'Wearables'},
  {slug:'cameras', icon:'📷', name:'Cameras'},
  {slug:'tablets', icon:'📲', name:'Tablets'},
  {slug:'gaming', icon:'🎮', name:'Gaming'},
  {slug:'fashion', icon:'👗', name:'Fashion'},
  {slug:'speakers', icon:'🔊', name:'Speakers'},
];

export default async function HomePage() {
  const [featured, categories, seoPages, bestDeals] = await Promise.all([
    fetchSSR<Product[]>('/products/featured', 60),
    fetchSSR<Category[]>('/categories', 300),
    fetchSSR<SEOPage[]>('/seo-pages', 120),
    fetchSSR<any>('/products?sort=price_asc&limit=8', 60).then((d: any) => Array.isArray(d) ? d : (d?.data || [])),
  ]);

  const topSEOPages = (seoPages as SEOPage[]).slice(0, 12);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <DealTicker items={TICKER_ITEMS} />
      <HeroBannerCarousel />

      {/* ─── TOP STORES ─── */}
      <section className="bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STORES.map(store => (
              <Link key={store.name} href={store.href}
                className={`${store.bg} border ${store.border} rounded-2xl p-4 flex items-center gap-3 hover:shadow-md transition-all group`}>
                <div className="w-11 h-11 bg-white dark:bg-slate-700 rounded-xl shadow-sm flex items-center justify-center text-2xl flex-shrink-0">{store.logo}</div>
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 dark:text-slate-100 text-sm">{store.name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{store.deals} deals</p>
                  <p className="text-xs font-semibold text-green-600 dark:text-green-400">{store.cashback} cashback</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CASHBACK HIGHLIGHT ─── */}
      <section className="bg-gradient-to-r from-green-600 to-emerald-600 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="text-white text-center md:text-left">
              <h2 className="text-xl font-black">💰 Earn Cashback on Every Purchase</h2>
              <p className="text-green-100 text-sm mt-0.5">Shop through BestDealKaro & earn extra savings</p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
              {CASHBACK_HIGHLIGHTS.map(cb => (
                <div key={cb.store} className="bg-white/15 backdrop-blur border border-white/25 rounded-xl px-4 py-2 text-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{cb.icon}</span>
                    <span className="text-white text-xs font-medium">{cb.store}</span>
                  </div>
                  <p className="text-green-100 text-xs font-black mt-0.5">{cb.cb}</p>
                </div>
              ))}
            </div>
            <Link href="/cashback" className="flex-shrink-0 bg-white text-green-700 font-black px-6 py-3 rounded-xl hover:bg-green-50 transition-colors shadow text-sm whitespace-nowrap">
              Learn About Cashback →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── DEAL OF THE DAY countdown ─── */}
      <section className="bg-gradient-to-r from-red-600 to-orange-600 py-5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <DealCountdown title="⚡ Deal of the Day" subtitle="Today's best deals — ends at midnight" />
            <Link href="/deals" className="bg-white text-red-600 font-black px-6 py-2.5 rounded-xl hover:bg-red-50 transition-colors text-sm flex-shrink-0">
              View All Deals →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── COUPON HIGHLIGHT ─── */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border border-orange-100 dark:border-orange-800 rounded-2xl p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
                <span className="text-orange-500 text-xs font-bold uppercase tracking-wider">Just Verified</span>
              </div>
              <h2 className="text-xl font-black text-gray-900 dark:text-slate-100 mb-1">🏷️ Exclusive Coupon Codes</h2>
              <p className="text-gray-500 dark:text-slate-400 text-sm">Hand-verified codes — copy & paste at checkout to save instantly.</p>
            </div>
            <div className="grid grid-cols-2 gap-2 flex-shrink-0">
              {[
                { label: 'AMZN30', store: 'Amazon', val: '30% OFF' },
                { label: 'FK15SALE', store: 'Flipkart', val: '₹150 OFF' },
                { label: 'MEESHO20', store: 'Meesho', val: '20% OFF' },
                { label: 'MYN25', store: 'Myntra', val: '25% OFF' },
              ].map(c => (
                <div key={c.label} className="bg-white dark:bg-slate-800 border-2 border-dashed border-orange-300 dark:border-orange-700 rounded-xl px-3 py-2 text-center">
                  <p className="font-mono font-black text-gray-800 dark:text-slate-200 text-sm">{c.label}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500">{c.store} · {c.val}</p>
                </div>
              ))}
            </div>
            <Link href="/coupons" className="flex-shrink-0 bg-orange-500 text-white font-black px-7 py-3 rounded-xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-200 dark:shadow-orange-900/30 whitespace-nowrap">
              Get All Coupons →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── TRENDING DEALS (tabbed, client-side) ─── */}
      <TrendingDealsSection />

      {/* ─── BUYING GUIDES ─── */}
      {topSEOPages.length > 0 && (
        <section className="bg-blue-950 dark:bg-slate-950 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">🏆 Expert Buying Guides</h2>
                <p className="text-blue-400 text-sm mt-1">Research before you buy — curated picks at every budget</p>
              </div>
              <Link href="/best" className="text-orange-400 hover:text-orange-300 text-sm font-semibold">View all →</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {topSEOPages.map(page => (
                <Link key={page.id} href={`/best/${page.slug}`}
                  className="group bg-blue-900/50 hover:bg-blue-800/60 border border-blue-800 rounded-xl p-3 transition-all">
                  <span className="text-xl mb-2 block">{CATEGORY_ICONS[page.category] || '📦'}</span>
                  <h3 className="font-semibold text-white text-xs leading-snug group-hover:text-orange-300 line-clamp-2">{page.title}</h3>
                  {page.maxPrice > 0 && (
                    <span className="inline-block mt-2 bg-orange-500/20 text-orange-300 text-xs px-2 py-0.5 rounded-full">
                      Under ₹{(page.maxPrice/1000).toFixed(0)}K
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── CATEGORIES ─── */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Shop by Category</h2>
          <Link href="/search" className="text-orange-500 hover:text-orange-600 text-sm font-semibold">View all →</Link>
        </div>
        {(categories as Category[]).length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {(categories as Category[]).slice(0, 10).map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {DEFAULT_CATEGORIES.map(c => (
              <Link key={c.slug} href={`/category/${c.slug}`}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all p-5 flex flex-col items-center gap-2 text-center group">
                <span className="text-3xl">{c.icon}</span>
                <span className="font-semibold text-gray-700 dark:text-slate-300 text-sm group-hover:text-orange-600 dark:group-hover:text-orange-400">{c.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ─── FEATURED PRODUCTS ─── */}
      {(featured as Product[]).length > 0 && (
        <section className="bg-gradient-to-b from-amber-50 dark:from-amber-900/10 to-white dark:to-slate-900 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="section-title">⭐ Editor's Choice</h2>
                <p className="text-gray-500 dark:text-slate-400 text-sm mt-0.5">Hand-picked products with the best value</p>
              </div>
              <Link href="/search?featured=true" className="text-orange-500 hover:text-orange-600 text-sm font-semibold">View all →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {(featured as Product[]).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── LOWEST PRICES ─── */}
      {(bestDeals as Product[]).length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="section-title">🔥 Lowest Prices Right Now</h2>
              <p className="text-gray-500 dark:text-slate-400 text-sm mt-0.5">Prices refreshed every hour</p>
            </div>
            <Link href="/deals" className="text-orange-500 hover:text-orange-600 text-sm font-semibold">View all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {(bestDeals as Product[]).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ─── HOW IT WORKS ─── */}
      <section className="bg-gray-900 dark:bg-slate-950 text-white py-14">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black mb-2">How BestDealKaro Works</h2>
            <p className="text-gray-400">Save money in 3 simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: '🔍', title: 'Search or Browse', desc: 'Find products or browse by category. See deals from all top Indian stores in one place.' },
              { step: '02', icon: '🏷️', title: 'Apply Coupon & Compare', desc: 'Copy exclusive coupon codes and compare prices across Amazon, Flipkart, Meesho & Myntra.' },
              { step: '03', icon: '💰', title: 'Buy & Earn Cashback', desc: 'Click through our link and save money. You pay less — we earn a small affiliate commission.' },
            ].map(s => (
              <div key={s.step} className="relative bg-gray-800 dark:bg-slate-900 rounded-2xl p-6 border border-gray-700 dark:border-slate-800">
                <span className="absolute top-4 right-4 text-4xl font-black text-gray-700 dark:text-slate-700">{s.step}</span>
                <div className="text-4xl mb-4">{s.icon}</div>
                <h3 className="font-bold text-white text-lg mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TRUST SIGNALS ─── */}
      <section className="bg-white dark:bg-slate-800 py-12 border-b border-gray-100 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-title text-center mb-8">Why 5 Lakh+ Shoppers Trust BestDealKaro</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: '🏷️', title: 'Verified Coupons', desc: 'All codes tested before listing' },
              { icon: '💰', title: 'Cashback & Savings', desc: 'Earn back on every purchase' },
              { icon: '⚖️', title: 'Price Comparison', desc: 'Compare 4 platforms instantly' },
              { icon: '📖', title: 'Expert Guides', desc: '36+ buying guides at every budget' },
            ].map(f => (
              <div key={f.title} className="text-center p-5 rounded-2xl bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800/50">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-1">{f.title}</h3>
                <p className="text-gray-500 dark:text-slate-400 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AppDownloadBanner />
      <RecentlyViewed />

      {/* ─── NEWSLETTER ─── */}
      <section className="max-w-3xl mx-auto px-4 py-14 text-center">
        <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100 mb-2">📧 Get Deal Alerts in Your Inbox</h2>
        <p className="text-gray-500 dark:text-slate-400 mb-6">Join thousands of smart shoppers. Daily deal digest + exclusive coupon drops.</p>
        <NewsletterSignup />
      </section>

      <div className="border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-800 py-4 px-4">
        <p className="text-xs text-gray-400 dark:text-slate-500 text-center max-w-4xl mx-auto">
          * BestDealKaro is a deals & affiliate platform. We earn a small commission when you purchase through our links — at no extra cost to you.
          Prices are sourced from partner platforms and may vary. Please verify before purchase.
        </p>
      </div>
    </div>
  );
}
