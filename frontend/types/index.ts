export interface AffiliateLink {
  platform: string;
  originalUrl: string;
  affiliateUrl: string;
  price: number;
  mrp: number;
  discount: number;
  availability: string;
}

export interface Spec {
  key: string;
  value: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string;
  category: string;
  categoryId?: string;
  images: string[];
  specs: Spec[];
  affiliates: AffiliateLink[];
  lowestPrice: number;
  highestPrice: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  active: boolean;
  tags: string[];
  brand: string;
  model: string;
  viewCount: number;
  clickCount: number;
  metaTitle?: string;
  metaDesc?: string;
  priceHistory?: PriceHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  active: boolean;
  productCount: number;
  sortOrder: number;
  updatedAt?: string;
}

export interface SEOPage {
  id: string;
  title: string;
  slug: string;
  heading: string;
  description: string;
  intro: string;
  category: string;
  maxPrice: number;
  minPrice: number;
  tags: string[];
  brand: string;
  sort: string;
  productIds: string[];
  metaTitle: string;
  metaDesc: string;
  faqs: FAQ[];
  active: boolean;
  viewCount: number;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  referralCode?: string;
  walletBalance?: number;
  totalEarned?: number;
  pendingCashback?: number;
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalClicks: number;
  clicksByPlatform: { platform: string; clicks: number }[];
  topProducts: { productId: string; productName: string; clicks: number }[];
  totalSeoPages: number;
  subscribers: number;
  totalCoupons: number;
  totalBlogPosts: number;
  totalPriceAlerts: number;
}


export interface PriceHistory {
  price: number;
  platform: string;
  recordedAt: string;
}

export interface Review {
  id: string;
  productSlug: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  approved: boolean;
  helpful: number;
  createdAt: string;
}

export interface PriceAlert {
  id: string;
  email: string;
  productId: string;
  productSlug?: string;
  productName?: string;
  targetPrice: number;
  platform: string;
  triggered: boolean;
  active: boolean;
  createdAt: string;
}

export const PLATFORM_CONFIG: Record<string, { name: string; color: string; bgColor: string; logo: string; cta: string }> = {
  amazon: {
    name: 'Amazon India',
    color: '#FF9900',
    bgColor: '#FFF8EC',
    logo: '🛍️',
    cta: 'Buy on Amazon',
  },
  flipkart: {
    name: 'Flipkart',
    color: '#2874F0',
    bgColor: '#EBF3FF',
    logo: '⭐',
    cta: 'Buy on Flipkart',
  },
  meesho: {
    name: 'Meesho',
    color: '#F43397',
    bgColor: '#FFF0F7',
    logo: '🎀',
    cta: 'Buy on Meesho',
  },
  myntra: {
    name: 'Myntra',
    color: '#FF3E6C',
    bgColor: '#FFF0F3',
    logo: '👗',
    cta: 'Buy on Myntra',
  },
};

export const SEO_PRICE_BRACKETS = [
  { label: 'Under ₹10,000', max: 10000 },
  { label: 'Under ₹20,000', max: 20000 },
  { label: 'Under ₹30,000', max: 30000 },
  { label: 'Under ₹50,000', max: 50000 },
  { label: 'Under ₹80,000', max: 80000 },
  { label: 'Under ₹1,00,000', max: 100000 },
];

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  platform: string;
  category: string;
  discount: string;
  minOrder: number;
  maxDiscount: number;
  expiresAt?: string;
  verified: boolean;
  usageCount: number;
  active: boolean;
  affiliateUrl: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  metaTitle: string;
  metaDesc: string;
  featured: boolean;
  published: boolean;
  viewCount: number;
  relatedProductIds: string[];
  createdAt: string;
  updatedAt: string;
}

