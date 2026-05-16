import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BlogPost } from '@/types';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { sanitizeHtml } from '@/lib/sanitize';

interface Props { params: { slug: string } }

async function getPost(slug: string): Promise<{ data: BlogPost }> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/blog/${slug}`, { next: { revalidate: 300 } });
  if (!res.ok) return notFound();
  return res.json();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { data: post } = await getPost(params.slug);
    return {
      title: post.metaTitle || post.title,
      description: post.metaDesc || post.excerpt,
      openGraph: { images: post.coverImage ? [{ url: post.coverImage }] : [] },
    };
  } catch { return { title: 'Article Not Found' }; }
}

export default async function BlogPostPage({ params }: Props) {
  const { data: post } = await getPost(params.slug);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    publisher: { '@type': 'Organization', name: 'BestDealKaro', logo: { '@type': 'ImageObject', url: `${process.env.NEXT_PUBLIC_SITE_URL}/logo.png` } },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <BreadcrumbSchema items={[
          { name: 'Home', url: '/' },
          { name: 'Blog', url: '/blog' },
          { name: post.title, url: `/blog/${post.slug}` },
        ]} />

        {post.category && (
          <Link href={`/blog?category=${post.category}`} className="inline-block text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-4 hover:bg-blue-100">
            {post.category}
          </Link>
        )}
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-slate-100 leading-tight mb-4">{post.title}</h1>

        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-slate-400 mb-6 pb-6 border-b dark:border-slate-700">
          {(post as any).authorName && <span className="font-medium text-gray-700 dark:text-slate-300">✍️ {(post as any).authorName}</span>}
          <span>📅 {new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          {(post as any).readTimeMin > 0 && <span>⏱️ {(post as any).readTimeMin} min read</span>}
          {post.viewCount > 0 && <span>👁️ {post.viewCount.toLocaleString()} reads</span>}
          {post.tags?.map(t => <span key={t} className="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-2 py-0.5 rounded text-xs">#{t}</span>)}
        </div>

        {post.coverImage && (
          <div className="relative aspect-video rounded-2xl overflow-hidden mb-8">
            <Image src={post.coverImage} alt={post.title} fill className="object-cover" priority sizes="(max-width: 896px) 100vw, 896px" />
          </div>
        )}

        {post.excerpt && (
          <p className="text-lg text-gray-600 leading-relaxed mb-8 font-medium border-l-4 border-blue-500 pl-4 bg-blue-50 py-3 rounded-r-lg">{post.excerpt}</p>
        )}

        {/* Article content */}
        <div className="prose prose-lg max-w-none mb-12 text-gray-700 dark:text-slate-300 leading-relaxed">
          {post.content ? (
            <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }} />
          ) : (
            <p className="text-gray-400 italic">Content coming soon...</p>
          )}
        </div>

        {/* Newsletter CTA */}
        <div className="bg-gradient-to-r from-green-500 to-teal-500 rounded-2xl p-8 text-white text-center mb-12">
          <h3 className="text-xl font-bold mb-2">💰 Never Miss a Deal Again</h3>
          <p className="text-green-100 mb-5">Get weekly deal roundups and price drop alerts directly in your inbox.</p>
          <div className="max-w-sm mx-auto">
            <NewsletterSignup compact />
          </div>
        </div>

        <div className="flex items-center justify-between border-t pt-6">
          <Link href="/blog" className="text-blue-600 hover:underline font-medium">← Back to Blog</Link>
          <Link href="/deals" className="text-blue-600 hover:underline font-medium">View Today's Deals →</Link>
        </div>
      </div>
    </>
  );
}
