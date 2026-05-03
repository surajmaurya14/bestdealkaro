'use client';

interface Props {
  items: string[];
}

export default function DealTicker({ items }: Props) {
  const doubled = [...items, ...items];

  return (
    <div className="bg-orange-500 dark:bg-orange-600 text-white text-xs py-1.5 overflow-hidden relative">
      <div className="flex animate-ticker whitespace-nowrap">
        {doubled.map((item, i) => (
          <span key={i} className="px-8 font-medium">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
