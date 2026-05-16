import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Product } from '@/types';
import PriceComparisonTable from '@/components/affiliate/PriceComparisonTable';
import ProductCard from '@/components/ui/ProductCard';
import StickyBuyButton from '@/components/ui/StickyBuyButton';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import WishlistButton from '@/components/ui/WishlistButton';
import ShareButton from '@/components/ui/ShareButton';
import PriceHistoryChart from '@/components/ui/PriceHistoryChart';
import ProductViewTracker from '@/components/ui/ProductViewTracker';
import ProductImageGallery from '@/components/ui/ProductImageGallery';
import ProductReviews from '@/components/ui/ProductReviews';

interface Props {
  params: { slug: string };
}

async function getProduct(slug: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/products/${slug}`,
    { next: { revalidate: 60 } }
  );
  if (!res.ok) return notFound();
  return res.json();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { data: product } = await getProduct(params.slug);
    const lowestPrice = product.affiliates?.filter((a: any) => a.price > 0)
      .reduce((min: number, a: any) => a.price < min ? a.price : min, Infinity) || 0;
    const title = product.metaTitle || `${product.name} Price in India — Compare Amazon, Flipkart`;
    const desc = product.metaDesc || `Buy ${product.name} at best price ₹${lowestPrice.toLocaleString('en-IN')}. Compare across Amazon India, Flipkart, Meesho & Myntra. Save money with BestDealKaro.`;
    return {
      title,
      description: desc,
      openGraph: {
        title, description: desc,
        images: product.images?.[0] ? [{ url: product.images[0], width: 800, height: 800, alt: product.name }] : [],
      },
      twitter: { card: 'summary_large_image', title, description: desc },
      alternates: { canonical: `/product/${product.slug}` },
    };
  } catch {
    return { title: 'Product Not Found' };
  }
}

export default async function ProductPage({ params }: Props) {
  const { data: product, related } = await getProduct(params.slug);

  const availableAffiliates = product.affiliates?.filter((a: any) => a.price > 0) || [];
  const lowestPrice = availableAffiliates.length > 0 ? Math.min(...availableAffiliates.map((a: any) => a.price)) : 0;
  const highestMRP = product.affiliates?.reduce((max: number, a: any) => a.mrp > max ? a.mrp : max, 0) || 0;
  const discount = highestMRP > 0 && lowestPrice > 0 ? Math.round(((highestMRP - lowestPrice) / highestMRP) * 100) : 0;
  const highestPrice = availableAffiliates.length > 0 ? Math.max(...availableAffiliates.map((a: any) => a.price)) : 0;
  const savings = highestPrice > lowestPrice ? highestPrice - lowestPrice : 0;
  const cheapestAffiliate = availableAffiliates.find((a: any) => a.price === lowestPrice);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images || [],
    brand: { '@type': 'Brand', name: product.brand || 'Unknown' },
    model: product.model,
    sku: product.model || product.id,
    aggregateRating: product.rating > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount || 1,
      bestRating: 5,
    } : undefined,
    offers: availableAffiliates.map((a: any) => ({
      '@type': 'Offer', price: a.price, priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: a.affiliateUrl || a.originalUrl,
      seller: { '@type': 'Organization', name: a.platform },
      // Google rich-results prefers a generous window; we refresh prices on
      // every cron tick so 30 days is a safe maximum.
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    })),
  };

  return (
    <>
      <ProductViewTracker product={{ id: product.id, slug: product.slug, name: product.name, images: product.images, lowestPrice, category: product.category }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />

      <div className="max-w-7xl mx-auto px-4 py-6 bg-gray-50 dark:bg-slate-900 min-h-screen">
        <BreadcrumbSchema items={[
          { name: 'Home', url: '/' },
          { name: product.category?.charAt(0).toUpperCase() + product.category?.slice(1) || 'Products', url: `/category/${product.category}` },
          { name: product.name, url: `/product/${product.slug}` },
        ]} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Interactive image gallery */}
          <ProductImageGallery
            images={product.images || []}
            name={product.name}
            featured={product.featured}
            discount={discount}
          />

          {/* Product details */}
          <div className="flex flex-col">
            {product.brand && (
              <Link
                href={`/brand/${product.brand.toLowerCase().replace(/\s+/g, '-')}`}
                className="text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-2 hover:underline w-fit"
              >
                {product.brand}
              </Link>
            )}
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-slate-100 leading-tight mb-3">{product.name}</h1>

            {/* Rating */}
            {product.rating > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={`text-base ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-200 dark:text-slate-600'}`}>★</span>
                  ))}
                </div>
                <span className="font-bold text-gray-800 dark:text-slate-200 text-sm">{product.rating.toFixed(1)}</span>
                {product.reviewCount > 0 && (
                  <span className="text-gray-400 dark:text-slate-500 text-sm">({product.reviewCount.toLocaleString()} ratings)</span>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-2 mb-5 flex-wrap">
              <WishlistButton productId={product.id} productName={product.name} showLabel />
              <ShareButton title={`${product.name} — Best Price in India`} />
              <Link
                href={`/compare?ids=${product.id}`}
                className="text-xs text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-700 px-3 py-1.5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors font-medium"
              >
                ⚖️ Compare
              </Link>
            </div>

            {/* Price section */}
            {lowestPrice > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-5 mb-5">
                <p className="text-xs font-bold text-green-700 dark:text-green-400 uppercase tracking-wide mb-1">🏆 Best Price Available</p>
                <div className="flex items-end gap-3 flex-wrap">
                  <p className="text-4xl font-black text-green-700 dark:text-green-400">₹{lowestPrice.toLocaleString('en-IN')}</p>
                  {highestMRP > lowestPrice && (
                    <div className="pb-1">
                      <p className="text-sm text-gray-400 line-through">₹{highestMRP.toLocaleString('en-IN')}</p>
                      <span className="text-xs bg-red-500 text-white font-black px-1.5 py-0.5 rounded">{discount}% off</span>
                    </div>
                  )}
                </div>
                {cheapestAffiliate && (
                  <p className="text-sm text-gray-600 dark:text-slate-400 mt-1.5">
                    on <span className="font-semibold capitalize">{cheapestAffiliate.platform}</span>
                    {savings > 0 && <span className="text-green-600 dark:text-green-400 ml-2">· Save ₹{savings.toLocaleString('en-IN')} vs other stores</span>}
                  </p>
                )}
              </div>
            )}

            {product.shortDesc && (
              <p className="text-gray-600 dark:text-slate-400 text-sm mb-5 leading-relaxed">{product.shortDesc}</p>
            )}

            {/* Price comparison table */}
            <div className="mb-5">
              <PriceComparisonTable affiliates={product.affiliates || []} productId={product.id} />
            </div>

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {product.tags.map((tag: string) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <p className="text-xs text-gray-400 dark:text-slate-500 italic mt-auto pt-2 border-t border-gray-100 dark:border-slate-700">
              🔒 We earn a small affiliate commission at no extra cost to you. Prices verified daily.
            </p>
          </div>
        </div>

        {/* Bottom section: Description + Specs + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-2 space-y-6">
            {product.description && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4">📋 About This Product</h2>
                <div className="text-gray-700 dark:text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">{product.description}</div>
              </div>
            )}

            {product.specs?.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4">⚙️ Technical Specifications</h2>
                <div className="divide-y divide-gray-50 dark:divide-slate-700">
                  {product.specs.map((spec: any, i: number) => (
                    <div key={i} className={`flex py-3 ${i % 2 === 0 ? 'bg-gray-50/60 dark:bg-slate-700/20' : ''} px-2 -mx-2 rounded`}>
                      <span className="text-gray-500 dark:text-slate-400 font-medium w-44 flex-shrink-0 text-sm">{spec.key}</span>
                      <span className="text-gray-800 dark:text-slate-200 text-sm flex-1 font-medium">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <NewsletterSignup />
          </div>

          {/* Right sidebar */}
          <div className="space-y-5">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-5 border border-blue-100 dark:border-blue-800">
              <h3 className="font-bold text-blue-900 dark:text-blue-300 mb-3 text-sm">✅ Why Compare on BestDealKaro?</h3>
              <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-300">
                {['Prices updated daily', 'Best price always highlighted', 'Compare across 4 platforms', 'No hidden charges or markup', 'Free price drop alerts'].map(t => (
                  <li key={t} className="flex items-center gap-2"><span className="text-blue-500 flex-shrink-0">✓</span>{t}</li>
                ))}
              </ul>
            </div>

            <PriceHistoryChart productName={product.name} currentPrice={lowestPrice} mrp={highestMRP} priceHistory={product.priceHistory} />

            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-2xl border border-orange-100 dark:border-orange-800 p-5">
              <p className="font-bold text-orange-900 dark:text-orange-300 mb-1">🔔 Price Drop Alert</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">Get notified instantly when price drops</p>
              <a
                href={`/price-alert?productId=${product.id}&name=${encodeURIComponent(product.name)}`}
                className="block w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 rounded-xl transition-colors text-sm"
              >
                🔔 Set Free Price Alert
              </a>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related?.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
                Similar {product.category?.charAt(0).toUpperCase() + product.category?.slice(1)} Products
              </h2>
              <Link href={`/category/${product.category}`} className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {related.map((p: Product) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>

      <ProductReviews productSlug={product.slug} productName={product.name} />

      <StickyBuyButton affiliates={product.affiliates || []} productId={product.id} />
    </>
  );
}
