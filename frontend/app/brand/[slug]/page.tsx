import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ProductCard from '@/components/ui/ProductCard';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { Product } from '@/types';

interface Props {
  params: { slug: string };
  searchParams: { page?: string; sort?: string };
}

function slugToBrand(slug: string) {
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

async function getBrandProducts(brand: string, page: number, sort: string) {
  try {
    const params = new URLSearchParams({ brand, page: String(page), limit: '20', sort: sort || 'rating' });
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/products?${params}`, { next: { revalidate: 60 } });
    if (!res.ok) return { data: [], total: 0, totalPages: 0 };
    return res.json();
  } catch { return { data: [], total: 0, totalPages: 0 }; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = slugToBrand(params.slug);
  return {
    title: `Best ${brand} Products in India 2024 — Price Comparison`,
    description: `Compare prices on all ${brand} products across Amazon India, Flipkart, Meesho & Myntra. Find the best ${brand} deals.`,
  };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const brand = slugToBrand(params.slug);
  const page = parseInt(searchParams.page || '1');
  const sort = searchParams.sort || 'rating';
  const { data: products, total, totalPages } = await getBrandProducts(brand, page, sort);

  if (!products || products.length === 0) return notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: brand, url: `/brand/${params.slug}` },
      ]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">All {brand} Products</h1>
        <p className="text-gray-500 mt-2">Compare {brand} prices across Amazon, Flipkart, Meesho & Myntra — {total} products found</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6 p-4 bg-white rounded-xl border">
        <span className="text-sm font-medium text-gray-600 self-center">Sort by:</span>
        {[
          { value: 'rating', label: '★ Best Rated' },
          { value: 'price_asc', label: '↑ Price' },
          { value: 'price_desc', label: '↓ Price' },
        ].map(opt => (
          <a key={opt.value} href={`/brand/${params.slug}?sort=${opt.value}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${sort === opt.value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {opt.label}
          </a>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
        {products.map((p: Product) => <ProductCard key={p.id} product={p} />)}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {page > 1 && <a href={`/brand/${params.slug}?page=${page-1}&sort=${sort}`} className="px-4 py-2 border rounded-lg hover:bg-gray-50">← Prev</a>}
          {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => (
            <a key={i+1} href={`/brand/${params.slug}?page=${i+1}&sort=${sort}`}
              className={`px-4 py-2 border rounded-lg ${i+1 === page ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}`}>{i+1}</a>
          ))}
          {page < totalPages && <a href={`/brand/${params.slug}?page=${page+1}&sort=${sort}`} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Next →</a>}
        </div>
      )}
    </div>
  );
}
