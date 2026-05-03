import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { BlogPost } from '@/types';
import NewsletterSignup from '@/components/ui/NewsletterSignup';

export const metadata: Metadata = {
  title: 'Shopping Guides, Deal Tips & Product Reviews | BestDealKaro Blog',
  description: 'Expert buying guides, price drop alerts, deal tips and product reviews. Learn how to save maximum money while shopping online in India.',
};

async function getPosts(category?: string): Promise<{ data: BlogPost[]; total: number }> {
  try {
    const params = new URLSearchParams({ limit: '12', ...(category ? { category } : {}) });
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/blog?${params}`, { next: { revalidate: 300 } });
    if (!res.ok) return { data: [], total: 0 };
    return res.json();
  } catch { return { data: [], total: 0 }; }
}

const CATEGORIES = [
  { slug: 'deals', name: '🔥 Deals', desc: 'Hot offers' },
  { slug: 'guides', name: '📖 Buying Guides', desc: 'Expert picks' },
  { slug: 'reviews', name: '⭐ Reviews', desc: 'Honest tests' },
  { slug: 'news', name: '📰 News', desc: 'Tech updates' },
];

const PLACEHOLDER_POSTS: Partial<BlogPost>[] = [
  { title: 'Best Diwali Sale Deals 2024 — Amazon & Flipkart', slug: 'best-diwali-sale-deals-2024', category: 'deals', excerpt: 'The biggest sale of the year is here. We picked the top 50 deals across electronics, fashion and home appliances.', coverImage: '', createdAt: new Date().toISOString() },
  { title: 'iPhone 15 vs Samsung S24 — Which Should You Buy?', slug: 'iphone-15-vs-samsung-s24', category: 'reviews', excerpt: 'A comprehensive comparison of the two flagship smartphones. We test cameras, battery, performance and value for money.', coverImage: '', createdAt: new Date().toISOString() },
  { title: 'Top 10 Ways to Save Money on Amazon India', slug: 'save-money-amazon-india-tips', category: 'guides', excerpt: 'From browser extensions to price tracking, here are the best strategies to pay less on every Amazon order.', coverImage: '', createdAt: new Date().toISOString() },
];

function PostCard({ post }: { post: Partial<BlogPost> }) {
  const categoryColors: Record<string, string> = {
    deals: 'bg-red-100 text-red-700',
    guides: 'bg-blue-100 text-blue-700',
    reviews: 'bg-yellow-100 text-yellow-700',
    news: 'bg-purple-100 text-purple-700',
  };

  return (
    <Link href={`/blog/${post.slug}`} className="group bg-white dark:bg-slate-800 rounded-2xl border hover:shadow-lg transition-all overflow-hidden flex flex-col">
      <div className="relative aspect-video bg-gradient-to-br from-blue-100 to-indigo-200 overflow-hidden">
        {post.coverImage ? (
          <Image src={post.coverImage} alt={post.title || ''} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 768px) 100vw, 33vw" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <span className="text-5xl opacity-40">📝</span>
          </div>
        )}
        {post.category && (
          <span className={`absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-full ${categoryColors[post.category] || 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300'}`}>
            {post.category}
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h2 className="font-bold text-gray-900 dark:text-slate-100 text-base leading-snug mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">{post.title}</h2>
        <p className="text-gray-500 dark:text-slate-500 text-sm leading-relaxed line-clamp-3 flex-1">{post.excerpt}</p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t">
          <span className="text-xs text-gray-400 dark:text-slate-600">{post.createdAt ? new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</span>
          <span className="text-sm text-blue-600 font-medium group-hover:underline">Read more →</span>
        </div>
      </div>
    </Link>
  );
}

export default async function BlogPage({ searchParams }: { searchParams: { category?: string } }) {
  const category = searchParams.category;
  const { data: posts, total } = await getPosts(category);
  const displayPosts = posts.length > 0 ? posts : PLACEHOLDER_POSTS;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-slate-100 mb-3">📚 Shopping Guides & Deals Blog</h1>
        <p className="text-xl text-gray-500 dark:text-slate-500 max-w-2xl mx-auto">Expert tips to save more, buying guides, price drop alerts, and honest product reviews.</p>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-3 justify-center mb-8">
        <a href="/blog" className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${!category ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 border text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:bg-slate-900'}`}>All Posts</a>
        {CATEGORIES.map(cat => (
          <a key={cat.slug} href={`/blog?category=${cat.slug}`}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${category === cat.slug ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 border text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:bg-slate-900'}`}>
            {cat.name}
          </a>
        ))}
      </div>

      {/* Posts grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {displayPosts.map((post, i) => <PostCard key={post.id || i} post={post} />)}
      </div>

      {posts.length === 0 && (
        <div className="text-center py-8 bg-blue-50 rounded-2xl mb-12">
          <p className="text-gray-500 dark:text-slate-500 text-sm">Articles coming soon! Subscribe to get notified when we publish.</p>
        </div>
      )}

      {/* Newsletter */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white text-center">
        <h2 className="text-2xl font-bold mb-2">📧 Get Deal Alerts in Your Inbox</h2>
        <p className="text-blue-100 mb-6">Weekly roundup of the best deals, plus instant alerts when prices drop.</p>
        <div className="max-w-md mx-auto">
          <NewsletterSignup compact />
        </div>
      </div>
    </div>
  );
}
