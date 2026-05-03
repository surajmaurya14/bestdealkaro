import { Metadata } from 'next';
import Link from 'next/link';
import { SEOPage } from '@/types';

export const metadata: Metadata = {
  title: 'Best Product Guides — Compare Top Products in India',
  description: 'Find the best products under any budget. Expert-curated buying guides for laptops, mobiles, tablets, headphones and more.',
};

async function getSEOPages(): Promise<SEOPage[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/seo-pages`, {
      next: { revalidate: 300 },
    });
    const data = await res.json();
    return data.data || [];
  } catch {
    return [];
  }
}

const CATEGORY_ICONS: Record<string, string> = {
  laptops: '💻',
  mobiles: '📱',
  tablets: '📲',
  headphones: '🎧',
  'smart-tvs': '📺',
  cameras: '📷',
  wearables: '⌚',
  speakers: '🔊',
  'gaming': '🎮',
  fashion: '👗',
};

export default async function BestProductsIndex() {
  const pages = await getSEOPages();

  // Group pages by category
  const byCategory: Record<string, SEOPage[]> = {};
  for (const page of pages) {
    const cat = page.category || 'other';
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(page);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-slate-100 mb-4">
          🏆 Best Product Buying Guides
        </h1>
        <p className="text-xl text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
          Expert-curated lists to help you find the best products at every budget — with real price comparisons across Amazon, Flipkart, Meesho & Myntra.
        </p>
      </div>

      {/* Quick nav */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {Object.keys(byCategory).map(cat => (
          <a
            key={cat}
            href={`#${cat}`}
            className="flex items-center gap-2 bg-white dark:bg-slate-800 border rounded-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 transition-all"
          >
            <span>{CATEGORY_ICONS[cat] || '📦'}</span>
            <span className="capitalize">{cat.replace(/-/g, ' ')}</span>
            <span className="bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-500 text-xs rounded-full px-2">{byCategory[cat].length}</span>
          </a>
        ))}
      </div>

      {/* Sections by category */}
      {Object.entries(byCategory).map(([category, catPages]) => (
        <section key={category} id={category} className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">{CATEGORY_ICONS[category] || '📦'}</span>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 capitalize">
              Best {category.replace(/-/g, ' ')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {catPages.map(page => (
              <Link
                key={page.id}
                href={`/best/${page.slug}`}
                className="group bg-white dark:bg-slate-800 rounded-xl border hover:border-blue-400 hover:shadow-md transition-all p-5 flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100 group-hover:text-blue-600 text-base leading-snug">
                    {page.title}
                  </h3>
                  {page.maxPrice > 0 && (
                    <span className="flex-shrink-0 ml-2 bg-blue-50 text-blue-700 text-xs font-bold px-2 py-1 rounded-full">
                      Under ₹{(page.maxPrice / 1000).toFixed(0)}K
                    </span>
                  )}
                </div>
                {page.description && (
                  <p className="text-sm text-gray-500 dark:text-slate-500 line-clamp-2 flex-1">{page.description}</p>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t">
                  <span className="text-xs text-gray-400 dark:text-slate-600">
                    Updated {new Date(page.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                  </span>
                  <span className="text-sm text-blue-600 font-medium group-hover:underline">View Guide →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {pages.length === 0 && (
        <div className="text-center py-16">
          <p className="text-4xl mb-4">📋</p>
          <p className="text-gray-500 dark:text-slate-500">No guides published yet. Check back soon!</p>
        </div>
      )}
    </div>
  );
}
