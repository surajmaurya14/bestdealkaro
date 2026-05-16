import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { SEOPage, Product } from '@/types';
import ProductCard from '@/components/ui/ProductCard';
import AffiliateButton from '@/components/affiliate/AffiliateButton';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import FAQSection from '@/components/seo/FAQSection';
import { sanitizeHtml } from '@/lib/sanitize';

interface Props {
  params: { slug: string };
}

async function getSEOPage(slug: string): Promise<{ data: SEOPage; products: Product[] }> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/seo-pages/${slug}`,
    { next: { revalidate: 120 } }
  );
  if (!res.ok) return notFound();
  return res.json();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { data: page } = await getSEOPage(params.slug);
    const title = page.metaTitle || page.title;
    const desc = page.metaDesc || page.description;
    return {
      title,
      description: desc,
      openGraph: {
        title,
        description: desc,
        type: 'website',
      },
      alternates: {
        canonical: `${process.env.NEXT_PUBLIC_SITE_URL}/best/${params.slug}`,
      },
    };
  } catch {
    return { title: 'Best Products' };
  }
}

function formatPrice(price: number) {
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)}L`;
  if (price >= 1000) return `₹${(price / 1000).toFixed(0)}K`;
  return `₹${price}`;
}

export default async function SEOLandingPage({ params }: Props) {
  const { data: page, products } = await getSEOPage(params.slug);

  // Schema for SEO
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.heading || page.title,
    description: page.description,
    dateModified: new Date().toISOString(),
    author: { '@type': 'Organization', name: 'BestDealKaro' },
  };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: page.title,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 10).map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.name,
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/product/${p.slug}`,
      image: p.images?.[0],
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <BreadcrumbSchema
          items={[
            { name: 'Home', url: '/' },
            { name: 'Best Products', url: '/best' },
            { name: page.title, url: `/best/${page.slug}` },
          ]}
        />

        {/* Hero */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white rounded-2xl p-8 mb-10">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                🏆 EDITOR'S PICKS
              </span>
              {page.maxPrice > 0 && (
                <span className="bg-white dark:bg-slate-800/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Under {formatPrice(page.maxPrice)}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-3">{page.heading || page.title}</h1>
            <p className="text-blue-100 text-lg mb-4">{page.description}</p>
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="flex items-center gap-1 bg-white dark:bg-slate-800/20 rounded-full px-3 py-1">
                ✓ Updated {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </span>
              <span className="flex items-center gap-1 bg-white dark:bg-slate-800/20 rounded-full px-3 py-1">
                ✓ {products.length} Products Compared
              </span>
              <span className="flex items-center gap-1 bg-white dark:bg-slate-800/20 rounded-full px-3 py-1">
                ✓ Best Prices Found
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Intro */}
            {page.intro && (
              <div
                className="prose max-w-none mb-8 text-gray-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-800 rounded-xl p-6 border"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.intro) }}
              />
            )}

            {/* Quick picks */}
            {products.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">⚡ Quick Picks</h2>
                  <span className="text-sm text-gray-500 dark:text-slate-400">— Scroll for details</span>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-3 snap-x">
                  {products.slice(0, 6).map((p, i) => (
                    <a
                      key={p.id}
                      href={`#product-${i + 1}`}
                      className="flex-shrink-0 snap-start bg-white dark:bg-slate-800 border rounded-xl p-3 w-40 hover:border-blue-400 hover:shadow-sm transition-all text-center"
                    >
                      <div className="w-16 h-16 mx-auto mb-2 relative">
                        {p.images?.[0] ? (
                          <Image src={p.images[0]} alt={p.name} fill className="object-contain" sizes="64px" />
                        ) : (
                          <div className="flex items-center justify-center h-full text-2xl">📦</div>
                        )}
                      </div>
                      <p className="text-xs font-medium text-gray-700 dark:text-slate-300 line-clamp-2">{p.name}</p>
                      {p.lowestPrice > 0 && (
                        <p className="text-xs font-bold text-green-600 mt-1">₹{p.lowestPrice.toLocaleString('en-IN')}</p>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed product list */}
            <div className="space-y-8">
              {products.map((product, index) => (
                <SEOProductCard key={product.id} product={product} rank={index + 1} pageId={page.id} />
              ))}
            </div>

            {/* FAQ Section */}
            {page.faqs?.length > 0 && (
              <div className="mt-12">
                <FAQSection faqs={page.faqs} />
              </div>
            )}

            {/* CTA */}
            <div className="mt-10 bg-blue-50 border border-blue-200 rounded-2xl p-6 text-center">
              <h3 className="font-bold text-lg text-gray-900 dark:text-slate-100 mb-2">Want more deals?</h3>
              <p className="text-gray-600 mb-4">Compare products across all categories</p>
              <Link href="/search" className="btn-primary inline-block">
                Browse All Products →
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="sticky top-20 space-y-6">
              {/* Quick ranking */}
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-5">
                <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-4">🏆 Quick Rankings</h3>
                <ol className="space-y-3">
                  {products.slice(0, 8).map((p, i) => (
                    <li key={p.id} className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        i === 0 ? 'bg-yellow-400 text-yellow-900' :
                        i === 1 ? 'bg-gray-300 text-gray-700 dark:text-slate-300' :
                        i === 2 ? 'bg-orange-300 text-orange-800' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <Link href={`/product/${p.slug}`} className="text-sm font-medium text-gray-800 hover:text-blue-600 line-clamp-1">
                          {p.name}
                        </Link>
                        {p.lowestPrice > 0 && (
                          <p className="text-xs text-green-600 font-semibold">₹{p.lowestPrice.toLocaleString('en-IN')}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Newsletter */}
              <NewsletterSignup />

              {/* Related pages */}
              <RelatedSEOPages currentSlug={page.slug} category={page.category} />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

// Detailed product card for SEO pages
function SEOProductCard({ product, rank, pageId }: { product: Product; rank: number; pageId: string }) {
  const lowestPrice = product.affiliates?.reduce(
    (min, a) => (a.price > 0 && (min === 0 || a.price < min) ? a.price : min), 0
  );
  const bestAffiliate = product.affiliates?.find(a => a.price === lowestPrice);

  return (
    <div id={`product-${rank}`} className="bg-white dark:bg-slate-800 rounded-2xl border shadow-sm overflow-hidden">
      {/* Rank badge + header */}
      <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-900 px-5 py-3 border-b">
        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
          rank === 1 ? 'bg-yellow-400 text-yellow-900' :
          rank === 2 ? 'bg-gray-300 text-gray-700 dark:text-slate-300' :
          rank === 3 ? 'bg-orange-300 text-orange-900' :
          'bg-blue-100 text-blue-700'
        }`}>
          #{rank}
        </span>
        <h2 className="font-bold text-gray-900 dark:text-slate-100 text-lg">{product.name}</h2>
        {rank === 1 && <span className="ml-auto badge-featured">Best Pick</span>}
      </div>

      <div className="p-5">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Image */}
          <div className="flex-shrink-0">
            <div className="relative w-40 h-40 bg-gray-50 dark:bg-slate-900 rounded-xl overflow-hidden mx-auto md:mx-0">
              {product.images?.[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-contain p-3"
                  sizes="160px"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-5xl">📦</div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            {/* Rating */}
            {product.rating > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={`text-sm ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
                <span className="font-semibold text-sm text-gray-700 dark:text-slate-300">{product.rating.toFixed(1)}</span>
                {product.reviewCount > 0 && <span className="text-xs text-gray-400">({product.reviewCount.toLocaleString()})</span>}
              </div>
            )}

            {/* Short desc */}
            {product.shortDesc && (
              <p className="text-gray-600 text-sm mb-3 leading-relaxed">{product.shortDesc}</p>
            )}

            {/* Key specs */}
            {product.specs?.slice(0, 4).length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                {product.specs.slice(0, 4).map((spec, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-slate-900 rounded-lg px-3 py-2">
                    <p className="text-xs text-gray-500 dark:text-slate-400">{spec.key}</p>
                    <p className="text-sm font-semibold text-gray-800">{spec.value}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Price comparison */}
            <div className="space-y-2">
              {[...product.affiliates]
                .filter(a => a.price > 0)
                .sort((a, b) => a.price - b.price)
                .slice(0, 3)
                .map(aff => (
                  <AffiliateButton
                    key={aff.platform}
                    affiliate={aff}
                    isLowest={aff.price === lowestPrice}
                    size="sm"
                    productId={product.id}
                    seoPageId={pageId}
                  />
                ))}
            </div>

            <div className="flex items-center justify-between mt-4">
              <Link
                href={`/product/${product.slug}`}
                className="text-sm text-orange-600 dark:text-orange-400 hover:text-orange-700 font-medium hover:underline"
              >
                Full specs & all prices →
              </Link>
              {lowestPrice > 0 && (
                <span className="text-lg font-bold text-green-600">
                  Best: ₹{lowestPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Related SEO pages sidebar widget
async function RelatedSEOPages({ currentSlug, category }: { currentSlug: string; category: string }) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/seo-pages`, {
      next: { revalidate: 300 },
    });
    const data = await res.json();
    const pages: SEOPage[] = (data.data || [])
      .filter((p: SEOPage) => p.slug !== currentSlug && p.category === category)
      .slice(0, 6);

    if (pages.length === 0) return null;

    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-4">📋 Related Guides</h3>
        <ul className="space-y-2">
          {pages.map(p => (
            <li key={p.id}>
              <Link href={`/best/${p.slug}`} className="text-sm text-orange-500 dark:text-orange-400 hover:text-orange-600 hover:underline flex items-start gap-2">
                <span className="mt-0.5 flex-shrink-0">→</span>
                <span>{p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  } catch {
    return null;
  }
}
