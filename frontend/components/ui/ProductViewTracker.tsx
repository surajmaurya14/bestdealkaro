'use client';

import { useEffect } from 'react';
import { trackRecentlyViewed } from '@/components/ui/RecentlyViewed';

interface Props {
  product: {
    id: string;
    slug: string;
    name: string;
    images?: string[];
    lowestPrice: number;
    category: string;
  };
}

export default function ProductViewTracker({ product }: Props) {
  useEffect(() => {
    trackRecentlyViewed(product);
  }, [product]);

  return null;
}
