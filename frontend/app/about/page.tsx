import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About BestDealKaro — India\'s Smartest Deals Platform',
  description: 'BestDealKaro is India\'s leading deals and coupons platform. Learn how we help millions of shoppers find the best prices across Amazon, Flipkart, Meesho and Myntra.',
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-2 mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl">
            BD
          </div>
          <span className="font-black text-4xl text-gray-900 dark:text-slate-100">BestDeal<span className="text-orange-500">Karo</span></span>
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-slate-100 mb-4">India's Smartest Deals Platform</h1>
        <p className="text-xl text-gray-500 dark:text-slate-500 max-w-2xl mx-auto leading-relaxed">
          We help millions of Indians shop smarter — with verified coupons, live price comparison, and expert buying guides.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-14">
        {[
          { value: '1,500+', label: 'Partner Stores' },
          { value: '50,000+', label: 'Active Deals' },
          { value: '4', label: 'Platforms Compared' },
          { value: '100%', label: 'Free to Use' },
        ].map(s => (
          <div key={s.label} className="bg-orange-50 rounded-2xl p-5 text-center border border-orange-100">
            <p className="text-3xl font-black text-orange-600">{s.value}</p>
            <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Mission */}
      <div className="bg-gray-900 text-white rounded-2xl p-8 mb-10">
        <h2 className="text-2xl font-black mb-4">🎯 Our Mission</h2>
        <p className="text-gray-300 text-lg leading-relaxed">
          At BestDealKaro, our mission is simple: help every Indian shopper save more money. We believe that finding the best deal shouldn't require hours of research across multiple websites. That's why we built a single platform where you can find verified coupons, compare prices instantly, and get expert advice — all for free.
        </p>
      </div>

      {/* How we make money */}
      <div className="bg-blue-50 rounded-2xl p-8 mb-10 border border-blue-100">
        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-3">💡 How Do We Make Money?</h2>
        <p className="text-gray-600 dark:text-slate-400 leading-relaxed">
          BestDealKaro is a free platform for shoppers. We earn a small affiliate commission from the e-commerce platforms (Amazon, Flipkart, Meesho, Myntra) when you make a purchase through our links. This commission comes from the platform's marketing budget — not from your pocket. You always pay the same price (or less, with our coupons).
        </p>
      </div>

      {/* Values */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-6">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { icon: '✅', title: 'Honesty First', desc: 'We only show verified, working coupons. We clearly disclose when we earn commissions.' },
            { icon: '🔍', title: 'Accuracy', desc: 'Prices are updated frequently. We always link directly to the product, never bait-and-switch.' },
            { icon: '🆓', title: 'Always Free', desc: 'BestDealKaro will always be free for shoppers. No sign-up required to see deals.' },
            { icon: '🇮🇳', title: 'Made for India', desc: 'Built specifically for Indian shoppers — Indian stores, Indian prices, Indian rupees.' },
          ].map(v => (
            <div key={v.title} className="flex gap-4 bg-white dark:bg-slate-800 rounded-2xl p-5 border">
              <span className="text-3xl flex-shrink-0">{v.icon}</span>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-1">{v.title}</h3>
                <p className="text-gray-500 dark:text-slate-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-10 text-white">
        <h2 className="text-2xl font-black mb-3">Start Saving Today</h2>
        <p className="text-orange-100 mb-6">Join thousands of smart shoppers who save money every day with BestDealKaro.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/coupons" className="bg-white dark:bg-slate-800 text-orange-600 font-black px-7 py-3 rounded-xl hover:bg-orange-50 transition-colors">
            View Coupons
          </Link>
          <Link href="/deals" className="bg-white dark:bg-slate-800/20 text-white font-bold px-7 py-3 rounded-xl hover:bg-white dark:bg-slate-800/30 transition-colors border border-white/30">
            Browse Deals
          </Link>
          <Link href="/contact" className="bg-white dark:bg-slate-800/20 text-white font-bold px-7 py-3 rounded-xl hover:bg-white dark:bg-slate-800/30 transition-colors border border-white/30">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
