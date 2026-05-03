import Link from 'next/link';

interface BreadcrumbItem {
  name: string;
  url: string;
}

export default function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${process.env.NEXT_PUBLIC_SITE_URL}${item.url}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav className="text-sm text-gray-500 mb-6 flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-1">
            {i < items.length - 1 ? (
              <>
                <Link href={item.url} className="hover:text-blue-600 transition-colors">{item.name}</Link>
                <span className="text-gray-300">/</span>
              </>
            ) : (
              <span className="text-gray-800 font-medium">{item.name}</span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
