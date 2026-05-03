import { Metadata } from 'next';
import Link from 'next/link';
import ProductCard from '@/components/ui/ProductCard';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import { Product } from '@/types';

export const metadata: Metadata = {
  title: 'Best Deals Today — Lowest Prices Across Amazon, Flipkart, Meesho & Myntra',
  description: 'Hottest deals updated daily on mobiles, laptops, earbuds, TVs and more. Compare and find the lowest prices across all top Indian e-commerce platforms.',
};

async function getDeals(sort: string, limit: number, category?: string) {
  try {
    const params = new URLSearchParams({ sort, limit: String(limit), ...(category ? { category } : {}) });
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/products?${params}`, { next: { revalidate: 60 } });
    const data = await res.json();
    return data.data || [];
  } catch { return []; }
}

const DEAL_SECTIONS = [
  { title: '📱 Mobile Deals', category: 'mobiles', sort: 'price_asc', limit: 8 },
  { title: '💻 Laptop Deals', category: 'laptops', sort: 'price_asc', limit: 8 },
  { title: '🎧 Audio Deals', category: 'headphones', sort: 'price_asc', limit: 8 },
  { title: '📺 Smart TV Deals', category: 'smart-tvs', sort: 'price_asc', limit: 4 },
];

export default async function DealsPage() {
  const [cheapest, topRated, ...sectionData] = await Promise.all([
    getDeals('price_asc', 8),
    getDeals('rating', 8),
    ...DEAL_SECTIONS.map(s => getDeals(s.sort, s.limit, s.category)),
  ]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900"><div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-2xl p-8 mb-10 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-2">🔥 Best Deals Today</h1>
        <p className="text-red-100 text-lg mb-4">Lowest prices on top products. Updated daily.</p>
        <div className="flex flex-wrap justify-center gap-3 text-sm">
          {['Amazon India', 'Flipkart', 'Meesho', 'Myntra'].map(p => (
            <span key={p} className="bg-white/20 rounded-full px-3 py-1">✓ {p}</span>
          ))}
        </div>
      </div>

      {/* Cheapest Products */}
      {cheapest.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">💰 Lowest Prices Right Now</h2>
            <Link href="/search?sort=price_asc" className="text-blue-600 hover:text-blue-700 text-sm font-medium">View all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {cheapest.map((p: Product) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Top Rated */}
      {topRated.length > 0 && (
        <section className="mb-12 bg-yellow-50 dark:bg-yellow-900/10 py-8 rounded-2xl px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">⭐ Best Rated Products</h2>
            <Link href="/search?sort=rating" className="text-blue-600 hover:text-blue-700 text-sm font-medium">View all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {topRated.map((p: Product) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Category Sections */}
      {DEAL_SECTIONS.map((section, i) => {
        const products = sectionData[i] || [];
        if (products.length === 0) return null;
        return (
          <section key={section.category} className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{section.title}</h2>
              <Link href={`/category/${section.category}`} className="text-blue-600 hover:text-blue-700 text-sm font-medium">View all →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {products.map((p: Product) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        );
      })}

      {/* Newsletter */}
      <div className="bg-blue-600 text-white rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold mb-2">📧 Never Miss a Deal</h2>
        <p className="text-blue-100 mb-6">Get daily deal alerts delivered to your inbox</p>
        <div className="max-w-md mx-auto">
          <NewsletterSignup compact />
        </div>
      </div>
    </div>
    </div>
  );
}
