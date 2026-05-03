import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'All Stores — Find Coupons & Deals | BestDealKaro',
  description: 'Browse deals and coupon codes from all your favourite online stores — Amazon, Flipkart, Meesho, Myntra and more. Find the best offer before you shop.',
};

const FEATURED_STORES = [
  {
    slug: 'amazon',
    name: 'Amazon India',
    logo: '🛍️',
    tagline: 'Largest selection, Prime delivery',
    deals: '25,000+',
    cashback: 'Up to 9%',
    color: '#FF9900',
    bg: 'from-orange-50 to-amber-50',
    border: 'border-orange-200',
    categories: ['Electronics', 'Fashion', 'Home', 'Books', 'Grocery'],
  },
  {
    slug: 'flipkart',
    name: 'Flipkart',
    logo: '⭐',
    tagline: 'Big Billion Days & SuperCoins',
    deals: '18,000+',
    cashback: 'Up to 10%',
    color: '#2874F0',
    bg: 'from-blue-50 to-indigo-50',
    border: 'border-blue-200',
    categories: ['Mobiles', 'Electronics', 'Fashion', 'Home', 'Beauty'],
  },
  {
    slug: 'meesho',
    name: 'Meesho',
    logo: '🎀',
    tagline: 'Lowest prices on fashion & home',
    deals: '12,000+',
    cashback: 'Up to 15%',
    color: '#F43397',
    bg: 'from-pink-50 to-rose-50',
    border: 'border-pink-200',
    categories: ['Fashion', 'Ethnic Wear', 'Home Decor', 'Beauty', 'Kids'],
  },
  {
    slug: 'myntra',
    name: 'Myntra',
    logo: '👗',
    tagline: 'India\'s leading fashion destination',
    deals: '8,000+',
    cashback: 'Up to 8%',
    color: '#FF3E6C',
    bg: 'from-red-50 to-pink-50',
    border: 'border-red-200',
    categories: ['Men', 'Women', 'Kids', 'Sports', 'Beauty'],
  },
];

const OTHER_STORES = [
  { name: 'Nykaa', icon: '💄', slug: 'nykaa', category: 'Beauty' },
  { name: 'Ajio', icon: '👔', slug: 'ajio', category: 'Fashion' },
  { name: 'Tata Cliq', icon: '🏷️', slug: 'tata-cliq', category: 'Multi-category' },
  { name: 'Boat', icon: '🎵', slug: 'boat', category: 'Audio' },
  { name: 'Noise', icon: '⌚', slug: 'noise', category: 'Wearables' },
  { name: 'pTron', icon: '🎧', slug: 'ptron', category: 'Audio' },
  { name: 'Mamaearth', icon: '🌿', slug: 'mamaearth', category: 'Skincare' },
  { name: 'Bewakoof', icon: '😎', slug: 'bewakoof', category: 'Fashion' },
];

export default function StoresPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-slate-100 mb-3">🏪 All Stores & Offers</h1>
        <p className="text-xl text-gray-500 dark:text-slate-500 max-w-2xl mx-auto">
          Find the best deals and coupon codes from India's top online stores — all in one place.
        </p>
      </div>

      {/* Featured 4 stores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {FEATURED_STORES.map(store => (
          <Link key={store.slug} href={`/stores/${store.slug}`}
            className={`group bg-gradient-to-br ${store.bg} border ${store.border} rounded-2xl p-6 hover:shadow-lg transition-all`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center text-3xl">
                  {store.logo}
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900 dark:text-slate-100">{store.name}</h2>
                  <p className="text-sm text-gray-500 dark:text-slate-500">{store.tagline}</p>
                </div>
              </div>
              <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-white dark:bg-slate-800/70 rounded-xl p-3 text-center">
                <p className="text-xl font-black" style={{ color: store.color }}>{store.deals}</p>
                <p className="text-xs text-gray-500 dark:text-slate-500">Active Deals</p>
              </div>
              <div className="bg-white dark:bg-slate-800/70 rounded-xl p-3 text-center">
                <p className="text-xl font-black text-green-600">{store.cashback}</p>
                <p className="text-xs text-gray-500 dark:text-slate-500">Commission Rate</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {store.categories.map(cat => (
                <span key={cat} className="text-xs bg-white dark:bg-slate-800/80 text-gray-600 dark:text-slate-400 px-3 py-1 rounded-full font-medium">{cat}</span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      {/* More stores */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-5">More Stores</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {OTHER_STORES.map(store => (
            <Link key={store.slug} href={`/stores/${store.slug}`}
              className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-5 flex flex-col items-center gap-3 hover:border-orange-300 hover:shadow-md transition-all text-center group">
              <span className="text-4xl">{store.icon}</span>
              <div>
                <p className="font-bold text-gray-900 dark:text-slate-100 group-hover:text-orange-600">{store.name}</p>
                <p className="text-xs text-gray-400 dark:text-slate-600">{store.category}</p>
              </div>
              <span className="text-xs bg-orange-50 text-orange-600 px-3 py-1 rounded-full font-medium">View Deals</span>
            </Link>
          ))}
        </div>
      </div>

      {/* SEO copy */}
      <div className="bg-gray-50 dark:bg-slate-900 rounded-2xl p-8 border">
        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-3">How to Get the Best Deals on BestDealKaro</h2>
        <div className="prose prose-sm text-gray-600 dark:text-slate-400 max-w-none">
          <p>BestDealKaro tracks deals and coupons from all major Indian e-commerce platforms. To get the best deal: first search for the product you want, then compare prices across Amazon, Flipkart, Meesho and Myntra. If a coupon is available for the platform with the best price, copy the code and apply it at checkout for additional savings.</p>
          <p className="mt-3">Our team verifies all coupon codes before listing them, so you can trust that every code on BestDealKaro is active. Deals are updated multiple times daily to ensure you always see the latest prices.</p>
        </div>
      </div>
    </div>
  );
}
