import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/ui/ProductCard';
import { Product } from '@/types';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

interface Props { params: { slug: string } }

const STORE_CONFIG: Record<string, {
  name: string; logo: string; color: string; bg: string;
  tagline: string; description: string; cashback: string;
  affiliateBase: string;
}> = {
  amazon: {
    name: 'Amazon India', logo: '🛍️', color: '#FF9900', bg: 'bg-orange-500',
    tagline: 'Largest selection + Prime delivery',
    description: "Shop on Amazon India through BestDealKaro and find the best prices on electronics, fashion, home products and more. Amazon offers free delivery on Prime orders and easy 30-day returns.",
    cashback: 'Up to 9% commission',
    affiliateBase: 'https://www.amazon.in/s?k=deals',
  },
  flipkart: {
    name: 'Flipkart', logo: '⭐', color: '#2874F0', bg: 'bg-blue-600',
    tagline: 'Big deals, SuperCoins & more',
    description: "Find the best deals on Flipkart through BestDealKaro. Flipkart is India's homegrown e-commerce giant offering great deals on mobiles, electronics, fashion, and daily essentials.",
    cashback: 'Up to 10% commission',
    affiliateBase: 'https://www.flipkart.com',
  },
  meesho: {
    name: 'Meesho', logo: '🎀', color: '#F43397', bg: 'bg-pink-500',
    tagline: 'Lowest prices on fashion & home',
    description: "Meesho offers incredibly low prices on ethnic wear, fashion, home decor and more. Find the best Meesho deals through BestDealKaro and save even more.",
    cashback: 'Up to 15% commission',
    affiliateBase: 'https://www.meesho.com',
  },
  myntra: {
    name: 'Myntra', logo: '👗', color: '#FF3E6C', bg: 'bg-red-500',
    tagline: "India's fashion & lifestyle destination",
    description: "Myntra is India's leading fashion and lifestyle platform. Find the best Myntra deals, sale offers and coupon codes through BestDealKaro.",
    cashback: 'Up to 8% commission',
    affiliateBase: 'https://www.myntra.com',
  },
};

async function getStoreProducts(platform: string): Promise<Product[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/products?limit=12&sort=rating`,
      { next: { revalidate: 120 } }
    );
    const data = await res.json();
    const products: Product[] = data.data || [];
    // Filter products that have this platform
    return products.filter(p => p.affiliates?.some(a => a.platform === platform));
  } catch { return []; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const store = STORE_CONFIG[params.slug];
  if (!store) return { title: 'Store Not Found' };
  return {
    title: `${store.name} Deals & Coupons — Best Offers Today | BestDealKaro`,
    description: `Find the latest ${store.name} deals, coupons and promo codes. ${store.cashback}. Updated daily.`,
  };
}

export default async function StorePage({ params }: Props) {
  const store = STORE_CONFIG[params.slug];
  if (!store) return notFound();

  const products = await getStoreProducts(params.slug);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Stores', url: '/stores' },
        { name: store.name, url: `/stores/${params.slug}` },
      ]} />

      {/* Store hero */}
      <div className={`${store.bg} text-white rounded-2xl p-8 mb-8`}>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex items-center justify-center text-4xl flex-shrink-0">
            {store.logo}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-black mb-1">{store.name} Deals & Coupons</h1>
            <p className="text-white/80 text-lg">{store.tagline}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-3xl font-black">{store.cashback}</p>
            <p className="text-white/70 text-sm">via BestDealKaro links</p>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link href={`/coupons?platform=${params.slug}`}
          className="bg-orange-100 text-orange-700 font-semibold px-5 py-2.5 rounded-xl hover:bg-orange-200 transition-colors">
          🏷️ {store.name} Coupons
        </Link>
        <Link href={`/search?platform=${params.slug}`}
          className="bg-gray-100 text-gray-700 dark:text-slate-300 font-semibold px-5 py-2.5 rounded-xl hover:bg-gray-200 transition-colors">
          🔍 All {store.name} Products
        </Link>
        <a href={store.affiliateBase} target="_blank" rel="noopener noreferrer"
          className="bg-white dark:bg-slate-800 border-2 border-gray-200 text-gray-700 dark:text-slate-300 font-semibold px-5 py-2.5 rounded-xl hover:border-gray-400 transition-colors">
          🌐 Visit {store.name} →
        </a>
      </div>

      {/* Products */}
      {products.length > 0 ? (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-5">Top Products on {store.name}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 dark:bg-slate-900 rounded-2xl p-10 text-center mb-10 border">
          <p className="text-4xl mb-3">{store.logo}</p>
          <p className="text-lg font-semibold text-gray-700 dark:text-slate-300 mb-2">Products coming soon!</p>
          <p className="text-gray-500 dark:text-slate-400 text-sm mb-5">Add products with {store.name} links via the admin panel.</p>
          <a href={store.affiliateBase} target="_blank" rel="noopener noreferrer"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl transition-colors">
            Browse {store.name} Directly →
          </a>
        </div>
      )}

      {/* Description */}
      <div className="bg-gray-50 dark:bg-slate-900 rounded-2xl p-7 border">
        <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-3">About {store.name} on BestDealKaro</h2>
        <p className="text-gray-600 leading-relaxed">{store.description}</p>
      </div>
    </div>
  );
}
