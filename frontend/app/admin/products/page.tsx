'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Product } from '@/types';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const totalPages = Math.ceil(total / 20);

  const fetchProducts = async (q?: string) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 20 };
      if (q || search) params.q = q ?? search;
      const data = await api.adminGetProducts(params);
      setProducts(data.data || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts(search);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    await api.adminDeleteProduct(id);
    fetchProducts();
  };

  const handleToggle = async (id: string) => {
    await api.adminToggleProduct(id);
    fetchProducts();
  };

  const handleToggleFeatured = async (id: string) => {
    await api.adminToggleFeatured(id);
    fetchProducts();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Products ({total})</h1>
        <Link href="/admin/products/new" className="btn-primary">
          + Add Product
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search products..."
          className="input-base max-w-xs"
        />
        <button type="submit" className="btn-primary text-sm px-4 py-2">Search</button>
        {search && (
          <button type="button" onClick={() => { setSearch(''); fetchProducts(''); }} className="text-sm text-gray-500 hover:text-gray-700 dark:text-slate-400 px-3">
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center text-gray-500 dark:text-slate-400">Loading...</div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-900 text-sm font-semibold text-gray-600">
              <tr>
                <th className="text-left p-4">Product</th>
                <th className="text-left p-4">Category</th>
                <th className="text-left p-4">Price</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 dark:bg-slate-900">
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-slate-100 text-sm">{p.name}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{p.brand}</p>
                      {p.featured && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">⭐ Featured</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-600 capitalize">{p.category}</td>
                  <td className="p-4 text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {p.lowestPrice > 0 ? `₹${p.lowestPrice.toLocaleString('en-IN')}` : '-'}
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {p.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="text-xs bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-200"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleToggle(p.id)}
                        className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-gray-200"
                      >
                        {p.active ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        onClick={() => handleToggleFeatured(p.id)}
                        className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-lg hover:bg-yellow-200"
                      >
                        {p.featured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} of {total}
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-700"
            >
              ← Prev
            </button>
            <span className="px-3 py-1.5 text-sm text-gray-600 dark:text-slate-400">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-700"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
