import { NextResponse } from 'next/server';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bestdealkaro.com';
  const apiUrl  = process.env.NEXT_PUBLIC_API_URL  || 'http://localhost:8080';

  let products:  any[] = [];
  let categories: any[] = [];
  let seoPages:   any[] = [];
  let blogPosts:  any[] = [];

  try {
    const [pRes, cRes, sRes, bRes] = await Promise.all([
      fetch(`${apiUrl}/api/v1/products?limit=1000`),
      fetch(`${apiUrl}/api/v1/categories`),
      fetch(`${apiUrl}/api/v1/seo-pages`),
      fetch(`${apiUrl}/api/v1/blog?limit=500`),
    ]);
    const [pData, cData, sData, bData] = await Promise.all([
      pRes.json(), cRes.json(), sRes.json(), bRes.json(),
    ]);
    products   = pData.data  || [];
    categories = cData.data  || [];
    seoPages   = sData.data  || [];
    blogPosts  = bData.data  || [];
  } catch {}

  const brands = [...new Set(products.map((p: any) => p.brand).filter(Boolean))];
  const STORES = ['amazon', 'flipkart', 'meesho', 'myntra'];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Core Pages -->
  <url><loc>${baseUrl}</loc><changefreq>daily</changefreq><priority>1.0</priority></url>
  <url><loc>${baseUrl}/deals</loc><changefreq>daily</changefreq><priority>0.95</priority></url>
  <url><loc>${baseUrl}/coupons</loc><changefreq>daily</changefreq><priority>0.95</priority></url>
  <url><loc>${baseUrl}/stores</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${baseUrl}/best</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${baseUrl}/blog</loc><changefreq>daily</changefreq><priority>0.85</priority></url>
  <url><loc>${baseUrl}/compare</loc><changefreq>weekly</changefreq><priority>0.75</priority></url>
  <url><loc>${baseUrl}/search</loc><changefreq>daily</changefreq><priority>0.7</priority></url>
  <url><loc>${baseUrl}/about</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
  <url><loc>${baseUrl}/contact</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>

  <!-- Stores -->
  ${STORES.map(s => `<url><loc>${baseUrl}/stores/${s}</loc><changefreq>daily</changefreq><priority>0.85</priority></url>`).join('\n  ')}

  <!-- Categories -->
  ${categories.map((c: any) => `
  <url>
    <loc>${baseUrl}/category/${c.slug}</loc>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>`).join('')}

  <!-- SEO Landing Pages -->
  ${seoPages.map((p: any) => `
  <url>
    <loc>${baseUrl}/best/${p.slug}</loc>
    <lastmod>${new Date(p.updatedAt || p.createdAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`).join('')}

  <!-- Brand Pages -->
  ${brands.map((brand: any) => `
  <url>
    <loc>${baseUrl}/brand/${encodeURIComponent(brand)}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('')}

  <!-- Blog Posts -->
  ${blogPosts.map((p: any) => `
  <url>
    <loc>${baseUrl}/blog/${p.slug}</loc>
    <lastmod>${new Date(p.updatedAt || p.createdAt).toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`).join('')}

  <!-- Products -->
  ${products.map((p: any) => `
  <url>
    <loc>${baseUrl}/product/${p.slug}</loc>
    <lastmod>${new Date(p.updatedAt).toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>`).join('')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
