'use client';

import { useState, useEffect, useCallback } from 'react';

export function useWishlist() {
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('bdk-wishlist') || '[]');
      setWishlist(new Set(stored));
    } catch {}

    const handler = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('bdk-wishlist') || '[]');
        setWishlist(new Set(stored));
      } catch {}
    };
    window.addEventListener('wishlist-change', handler);
    return () => window.removeEventListener('wishlist-change', handler);
  }, []);

  const toggle = useCallback((id: string) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      try {
        localStorage.setItem('bdk-wishlist', JSON.stringify([...next]));
        window.dispatchEvent(new Event('wishlist-change'));
      } catch {}
      return next;
    });
  }, []);

  return { wishlist, toggle, count: wishlist.size };
}

interface Props {
  productId: string;
  productName: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function WishlistButton({ productId, productName, size = 'md', showLabel }: Props) {
  const { wishlist, toggle } = useWishlist();
  const [animate, setAnimate] = useState(false);
  const isWishlisted = wishlist.has(productId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAnimate(true);
    toggle(productId);
    setTimeout(() => setAnimate(false), 400);
  };

  const sizeClass = size === 'sm' ? 'text-sm p-1' : size === 'lg' ? 'text-2xl p-2' : 'text-base p-1.5';

  return (
    <button
      onClick={handleClick}
      aria-label={isWishlisted ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`rounded-full transition-all flex items-center gap-1.5 flex-shrink-0 ${sizeClass} ${
        isWishlisted
          ? 'text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30'
          : 'text-gray-400 dark:text-slate-500 bg-gray-100 dark:bg-slate-700 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-400'
      } ${animate ? 'scale-125' : 'scale-100'}`}
      style={{ transition: 'transform 0.2s ease, background-color 0.2s' }}
    >
      <span style={{ transition: 'transform 0.2s' }}>
        {isWishlisted ? '❤️' : '🤍'}
      </span>
      {showLabel && <span className="text-xs font-medium">{isWishlisted ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
