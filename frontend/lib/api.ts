const API_BASE = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1`
  : 'http://localhost:8080/api/v1';

const AUTH_KEY = 'ck_auth';

function readToken(): string | null {
  if (typeof window === 'undefined') return null;
  // Canonical: { token, user } in ck_auth
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.token) return parsed.token;
    }
  } catch {}
  // Legacy fallback (older admin login)
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = readToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (e) {
    throw new Error('Network error — please check your connection');
  }

  if (res.status === 401 && typeof window !== 'undefined') {
    // Token rejected — clear it so the next protected route triggers a re-login.
    try {
      localStorage.removeItem(AUTH_KEY);
      localStorage.removeItem('token');
      localStorage.removeItem('role');
    } catch {}
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `Request failed (${res.status})`);
  }
  // 204 No Content
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

export const api = {
  // Products
  getProducts: (params?: Record<string, string | number>) => {
    const q = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
    return request<any>(`/products${q}`);
  },
  getFeaturedProducts: () => request<any>('/products/featured'),
  getProduct: (slug: string) => request<any>(`/products/${slug}`),
  getRelated: (slug: string) => request<any>(`/products/${slug}/related`),
  searchProducts: (params: Record<string, string | number>) =>
    request<any>(`/products/search?${new URLSearchParams(params as Record<string, string>).toString()}`),
  compareProducts: (ids: string[]) => request<any>(`/products/compare?ids=${ids.join(',')}`),
  getProductsByIds: (ids: string[]) => request<any>(`/products/by-ids?ids=${ids.join(',')}`),

  // Categories
  getCategories: () => request<any>('/categories'),
  getCategory: (slug: string) => request<any>(`/categories/${slug}`),
  getCategoryProducts: (slug: string, params?: Record<string, string | number>) => {
    const q = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
    return request<any>(`/categories/${slug}/products${q}`);
  },
  getCategoryBrands: (slug: string) => request<any>(`/categories/${slug}/brands`),
  // SEO Pages
  getSEOPages: () => request<any>('/seo-pages'),
  getSEOPage: (slug: string) => request<any>(`/seo-pages/${slug}`),

  // Coupons
  getCoupons: (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/coupons${q}`);
  },
  getCoupon: (id: string) => request<any>(`/coupons/${id}`),
  trackCoupon: (id: string) => request<any>(`/coupons/${id}/track`, { method: 'POST' }),

  // Blog
  getBlogPosts: (params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/blog${q}`);
  },
  getFeaturedPosts: () => request<any>('/blog/featured'),
  getBlogPost: (slug: string) => request<any>(`/blog/${slug}`),

  // Analytics
  trackClick: (productId: string, platform: string, seoPageId?: string) =>
    request<any>('/track/click', {
      method: 'POST',
      body: JSON.stringify({ productId, platform, seoPageId: seoPageId || '' }),
    }),
  subscribe: (email: string) =>
    request<any>('/subscribe', { method: 'POST', body: JSON.stringify({ email }) }),
  setPriceAlert: (productId: string, email: string, targetPrice?: number, platform?: string) =>
    request<any>('/price-alert', {
      method: 'POST',
      body: JSON.stringify({ productId, email, targetPrice: targetPrice || 0, platform: platform || '' }),
    }),

  // Authenticated lookup — returns alerts for the logged-in user's email.
  getMyAlerts: () => request<any>(`/price-alerts`),

  // Auth
  login: (email: string, password: string) =>
    request<any>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string, referralCode?: string) =>
    request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, referralCode: referralCode || '' }),
    }),
  me: () => request<any>('/auth/me'),

  // Admin - Products
  adminGetProducts: (params?: Record<string, string | number>) => {
    const q = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
    return request<any>(`/admin/products${q}`);
  },
  adminGetProduct: (id: string) => request<any>(`/admin/products/${id}`),
  adminCreateProduct: (data: any) =>
    request<any>('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateProduct: (id: string, data: any) =>
    request<any>(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteProduct: (id: string) =>
    request<any>(`/admin/products/${id}`, { method: 'DELETE' }),
  adminToggleProduct: (id: string) =>
    request<any>(`/admin/products/${id}/toggle`, { method: 'PATCH' }),
  adminToggleFeatured: (id: string) =>
    request<any>(`/admin/products/${id}/featured`, { method: 'PATCH' }),
  adminBulkImport: (products: any[]) =>
    request<any>('/admin/products/bulk-import', { method: 'POST', body: JSON.stringify(products) }),

  // Admin - Categories
  adminGetCategories: () => request<any>('/admin/categories'),
  adminCreateCategory: (data: any) =>
    request<any>('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateCategory: (id: string, data: any) =>
    request<any>(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteCategory: (id: string) =>
    request<any>(`/admin/categories/${id}`, { method: 'DELETE' }),

  // Admin - SEO Pages
  adminGetSEOPages: () => request<any>('/admin/seo-pages'),
  adminCreateSEOPage: (data: any) =>
    request<any>('/admin/seo-pages', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateSEOPage: (id: string, data: any) =>
    request<any>(`/admin/seo-pages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteSEOPage: (id: string) =>
    request<any>(`/admin/seo-pages/${id}`, { method: 'DELETE' }),

  // Admin - Coupons
  adminGetCoupons: () => request<any>('/admin/coupons'),
  adminCreateCoupon: (data: any) =>
    request<any>('/admin/coupons', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateCoupon: (id: string, data: any) =>
    request<any>(`/admin/coupons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteCoupon: (id: string) =>
    request<any>(`/admin/coupons/${id}`, { method: 'DELETE' }),

  // Admin - Blog
  adminGetBlogPosts: () => request<any>('/admin/blog'),
  adminCreateBlogPost: (data: any) =>
    request<any>('/admin/blog', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateBlogPost: (id: string, data: any) =>
    request<any>(`/admin/blog/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteBlogPost: (id: string) =>
    request<any>(`/admin/blog/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: (slug: string) => request<any>(`/reviews?slug=${encodeURIComponent(slug)}`),
  submitReview: (data: any) => request<any>('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  markReviewHelpful: (id: string) => request<any>(`/reviews/${id}/helpful`, { method: 'POST' }),

  // Admin - Reviews
  adminGetReviews: () => request<any>('/admin/reviews'),
  adminApproveReview: (id: string) => request<any>(`/admin/reviews/${id}/approve`, { method: 'PATCH' }),
  adminDeleteReview: (id: string) => request<any>(`/admin/reviews/${id}`, { method: 'DELETE' }),

  // Admin - Misc
  adminDashboard: () => request<any>('/admin/dashboard'),
  adminConvertURL: (url: string) =>
    request<any>('/admin/affiliate/convert', { method: 'POST', body: JSON.stringify({ url }) }),
  adminClickAnalytics: () => request<any>('/admin/analytics/clicks'),
  adminListSubscribers: (params?: { page?: number; limit?: number }) => {
    const q = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
    return request<any>(`/admin/analytics/subscribers${q}`);
  },
  adminListPriceAlerts: () => request<any>('/admin/analytics/price-alerts'),
  adminDeleteAlertsByEmail: (email: string) => request<any>(`/admin/analytics/price-alerts?email=${encodeURIComponent(email)}`, { method: 'DELETE' }),
};

export default api;
