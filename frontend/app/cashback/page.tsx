import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Cashback Offers — Earn Money on Every Purchase | BestDealKaro',
  description: 'Earn cashback on every online purchase in India. Get up to 15% cashback on Amazon, Flipkart, Meesho, Myntra and 100+ top stores. Free to join.',
};

const STORES_CASHBACK = [
  { name: 'Amazon India', icon: '🛍️', rate: 'Up to 9%', popular: true, color: '#FF9900', bg: 'bg-orange-50', href: '/stores/amazon', categories: ['Electronics', 'Fashion', 'Home', 'Grocery'] },
  { name: 'Flipkart', icon: '⭐', rate: 'Up to 10%', popular: true, color: '#2874F0', bg: 'bg-blue-50', href: '/stores/flipkart', categories: ['Mobiles', 'Electronics', 'Fashion', 'Home'] },
  { name: 'Meesho', icon: '🎀', rate: 'Up to 15%', popular: true, color: '#F43397', bg: 'bg-pink-50', href: '/stores/meesho', categories: ['Fashion', 'Ethnic', 'Home Decor', 'Beauty'] },
  { name: 'Myntra', icon: '👗', rate: 'Up to 8%', popular: true, color: '#FF3E6C', bg: 'bg-red-50', href: '/stores/myntra', categories: ['Men', 'Women', 'Kids', 'Sports'] },
  { name: 'Nykaa', icon: '💄', rate: 'Up to 12%', popular: false, color: '#F4627C', bg: 'bg-rose-50', href: '/stores/nykaa', categories: ['Beauty', 'Skincare', 'Makeup'] },
  { name: 'Ajio', icon: '👔', rate: 'Up to 6%', popular: false, color: '#333', bg: 'bg-gray-50 dark:bg-slate-900', href: '/stores/ajio', categories: ['Fashion', 'Branded', 'Sale'] },
  { name: 'Tata Cliq', icon: '🏷️', rate: 'Up to 5%', popular: false, color: '#0055A5', bg: 'bg-blue-50', href: '/stores/tata-cliq', categories: ['Electronics', 'Fashion', 'Luxury'] },
  { name: 'Boat', icon: '🎵', rate: 'Up to 7%', popular: false, color: '#E63946', bg: 'bg-red-50', href: '/stores/boat', categories: ['Audio', 'Earbuds', 'Headphones'] },
];

const HOW_IT_WORKS = [
  { step: 1, icon: '🔗', title: 'Click Through BestDealKaro', desc: 'Visit any store by clicking our affiliate link — this activates your cashback session.' },
  { step: 2, icon: '🛒', title: 'Shop as Usual', desc: 'Add items to cart, apply any available coupon codes, and complete your purchase normally.' },
  { step: 3, icon: '💰', title: 'We Share Our Commission', desc: 'We earn an affiliate commission. We pass a portion back to you as cashback savings.' },
  { step: 4, icon: '🎉', title: 'Enjoy Double Savings', desc: 'You save with coupons AND get additional savings through our affiliate cashback program.' },
];

export default function CashbackPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-green-600 to-emerald-700 text-white rounded-2xl p-8 md:p-12 mb-12 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white dark:bg-slate-800 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white dark:bg-slate-800 rounded-full blur-3xl translate-x-1/4 translate-y-1/4" />
        </div>
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white dark:bg-slate-800/20 rounded-full px-4 py-1.5 text-sm font-semibold mb-4">
            <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
            India's Smartest Cashback Platform
          </div>
          <h1 className="text-3xl md:text-5xl font-black mb-4">Earn Cashback on Every Purchase</h1>
          <p className="text-green-100 text-lg max-w-2xl mx-auto mb-8">
            Shop at 100+ top Indian stores through BestDealKaro and earn up to 15% cashback.
            Use coupon codes + cashback for maximum savings.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            {['✅ 100% Free', '✅ No Registration Required', '✅ Works with Coupons', '✅ 100+ Stores'].map(t => (
              <span key={t} className="bg-white dark:bg-slate-800/20 rounded-full px-4 py-1.5">{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <section className="mb-14">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100 mb-2">How Cashback Works</h2>
          <p className="text-gray-500 dark:text-slate-500">Simple, transparent, and completely free</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {HOW_IT_WORKS.map(step => (
            <div key={step.step} className="relative">
              {step.step < 4 && (
                <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-green-200 to-transparent z-0" />
              )}
              <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 text-center relative z-10 hover:shadow-md transition-all">
                <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">
                  {step.icon}
                </div>
                <div className="w-6 h-6 bg-green-600 text-white text-xs font-black rounded-full flex items-center justify-center mx-auto mb-3">
                  {step.step}
                </div>
                <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-2 text-sm">{step.title}</h3>
                <p className="text-xs text-gray-500 dark:text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Cashback Stores */}
      <section className="mb-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100">🏪 Cashback at Top Stores</h2>
            <p className="text-gray-500 dark:text-slate-500 text-sm mt-1">Click any store to activate cashback & see exclusive coupons</p>
          </div>
          <Link href="/stores" className="text-green-600 hover:text-green-700 text-sm font-semibold">View all stores →</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STORES_CASHBACK.map(store => (
            <Link key={store.name} href={store.href}
              className={`group ${store.bg} border border-gray-100 dark:border-slate-700 rounded-2xl p-5 hover:shadow-lg transition-all`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm flex items-center justify-center text-2xl">
                    {store.icon}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-slate-100 text-sm">{store.name}</p>
                    {store.popular && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Popular</span>}
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800/80 rounded-xl p-3 text-center mb-3">
                <p className="text-xl font-black text-green-600">{store.rate}</p>
                <p className="text-xs text-gray-500 dark:text-slate-500">Cashback</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {store.categories.slice(0, 3).map(cat => (
                  <span key={cat} className="text-xs bg-white dark:bg-slate-800/70 text-gray-600 dark:text-slate-400 px-2 py-0.5 rounded-full">{cat}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Maximize Savings tip */}
      <section className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-2xl p-8 mb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100 mb-3">💡 Maximize Your Savings</h2>
            <p className="text-gray-600 dark:text-slate-400 mb-5">Combine cashback with coupon codes for the highest discount possible on every order.</p>
            <div className="space-y-3">
              {[
                { a: 'Find a coupon code', b: 'Get an extra 10-30% off' },
                { a: 'Shop through our link', b: 'Activate cashback session' },
                { a: 'Apply coupon at checkout', b: 'Double savings activated!' },
              ].map((tip, i) => (
                <div key={i} className="flex items-center gap-3 bg-white dark:bg-slate-800 rounded-xl px-4 py-3 shadow-sm">
                  <span className="w-6 h-6 bg-orange-500 text-white text-xs font-black rounded-full flex items-center justify-center flex-shrink-0">{i + 1}</span>
                  <span className="text-sm text-gray-700 dark:text-slate-300 font-medium">{tip.a}</span>
                  <span className="text-xs text-gray-400 dark:text-slate-600 mx-1">→</span>
                  <span className="text-sm text-green-600 font-semibold">{tip.b}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="text-center">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-md inline-block">
              <p className="text-6xl font-black text-green-600 mb-2">25%+</p>
              <p className="text-gray-700 dark:text-slate-300 font-bold">Average savings per order</p>
              <p className="text-gray-400 dark:text-slate-600 text-sm mt-1">With coupon + cashback combined</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mb-12">
        <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100 mb-6">❓ Cashback FAQs</h2>
        <div className="space-y-4">
          {[
            { q: 'Is cashback really free?', a: 'Yes, 100% free. We earn an affiliate commission from stores when you shop through our links. We share a portion of that as savings to you.' },
            { q: 'Do I need to create an account?', a: 'No account needed to use coupons or compare prices. Some advanced features may require email signup in the future.' },
            { q: 'Can I combine cashback with coupons?', a: 'Absolutely! That\'s actually our recommended approach. Find a coupon, then click through our store link and apply the coupon at checkout.' },
            { q: 'How soon do I save?', a: 'Instantly! When you apply a coupon code at checkout, you save immediately. The cashback model means you\'re already getting a deal by shopping through our curated links.' },
            { q: 'Which stores offer the highest cashback?', a: 'Meesho currently offers up to 15%, followed by Flipkart at 10%, Amazon at 9%, and Nykaa at 12%. Check each store page for current rates.' },
          ].map(faq => (
            <div key={faq.q} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl p-5">
              <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-2">{faq.q}</h3>
              <p className="text-gray-600 dark:text-slate-400 text-sm">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="text-center">
        <Link href="/coupons" className="bg-orange-500 text-white font-black px-8 py-4 rounded-xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-200 text-base">
          🏷️ Start Saving with Coupons →
        </Link>
      </div>
    </div>
  );
}
