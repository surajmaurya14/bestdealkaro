import Link from 'next/link';
import { Category } from '@/types';

const ICONS: Record<string, string> = {
  laptops: '💻', mobiles: '📱', tablets: '📲', headphones: '🎧',
  'smart-tvs': '📺', cameras: '📷', wearables: '⌚', speakers: '🔊',
  gaming: '🎮', fashion: '👗', default: '📦',
};

interface Props { category: Category; }

export default function CategoryCard({ category }: Props) {
  const icon = ICONS[category.slug] || ICONS.default;
  return (
    <Link
      href={`/category/${category.slug}`}
      className="group bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-md transition-all p-5 flex flex-col items-center gap-2 text-center"
    >
      <span className="text-3xl group-hover:scale-110 transition-transform duration-200">{icon}</span>
      <p className="font-semibold text-gray-700 dark:text-slate-300 text-sm group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
        {category.name}
      </p>
      {category.productCount > 0 && (
        <span className="text-xs text-gray-400 dark:text-slate-500">{category.productCount} products</span>
      )}
    </Link>
  );
}
