import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/ui/ProductCard';
import { Product, Category } from '@/types';

interface Props {
  params: { slug: string };
  searchParams: { sort?: string; page?: string; minPrice?: string; maxPrice?: string };
}

async function getCategory(slug: string): Promise<Category> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/${slug}`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) return notFound();
  const data = await res.json();
  return data.data;
}

async function getCategoryProducts(slug: string, searchParams: Props['searchParams']) {
  const params = new URLSearchParams({
    page: searchParams.page || '1',
    limit: '20',
    ...(searchParams.sort ? { sort: searchParams.sort } : {}),
    ...(searchParams.minPrice ? { minPrice: searchParams.minPrice } : {}),
    ...(searchParams.maxPrice ? { maxPrice: searchParams.maxPrice } : {}),
  });

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/${slug}/products?${params}`,
    { next: { revalidate: 60 } }
  );
  if (!res.ok) return { data: [], total: 0, totalPages: 0, page: 1, limit: 20 };
  return res.json();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const cat = await getCategory(params.slug);
    return {
      title: `${cat.name} - Best Deals`,
      description: cat.description,
    };
  } catch {
    return { title: 'Category' };
  }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [category, { data: products, total, totalPages }] = await Promise.all([
    getCategory(params.slug),
    getCategoryProducts(params.slug, searchParams),
  ]);

  const page = parseInt(searchParams.page || '1');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900"><div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100">{category.name}</h1>
        {category.description && (
          <p className="text-gray-600 mt-2">{category.description}</p>
        )}
        <p className="text-sm text-gray-400 mt-1">{total} products found</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap gap-3 mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border">
        <span className="text-sm font-medium text-gray-600 self-center">Sort:</span>
        {[
          { value: '', label: 'Latest' },
          { value: 'price_asc', label: '↑ Price' },
          { value: 'price_desc', label: '↓ Price' },
          { value: 'rating', label: '★ Rating' },
        ].map((opt) => (
          <a
            key={opt.value}
            href={`/category/${params.slug}?sort=${opt.value}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              (searchParams.sort || '') === opt.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
            }`}
          >
            {opt.label}
          </a>
        ))}
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-4">📦</p>
          <p className="text-gray-500 dark:text-slate-400 text-lg">No products in this category yet</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {page > 1 && (
                <a
                  href={`/category/${params.slug}?page=${page - 1}&sort=${searchParams.sort || ''}`}
                  className="px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
                >
                  ← Prev
                </a>
              )}
              {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
                const p = i + 1;
                return (
                  <a
                    key={p}
                    href={`/category/${params.slug}?page=${p}&sort=${searchParams.sort || ''}`}
                    className={`px-4 py-2 border rounded-lg ${
                      p === page ? 'bg-orange-500 text-white border-orange-500' : 'hover:bg-gray-50 dark:bg-slate-900'
                    }`}
                  >
                    {p}
                  </a>
                );
              })}
              {page < totalPages && (
                <a
                  href={`/category/${params.slug}?page=${page + 1}&sort=${searchParams.sort || ''}`}
                  className="px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
                >
                  Next →
                </a>
              )}
            </div>
          )}
        </>
      )}
    </div>
    </div>
  );
}
