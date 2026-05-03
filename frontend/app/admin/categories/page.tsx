'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Category } from '@/types';

const emptyForm = { name: '', slug: '', description: '', icon: '', active: true };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await api.adminGetCategories();
      setCategories(data.data || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const startEdit = (cat: Category) => {
    setEditId(cat.id);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description || '', icon: cat.icon || '', active: cat.active });
  };

  const cancelEdit = () => { setEditId(null); setForm(emptyForm); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') };
    try {
      if (editId) {
        await api.adminUpdateCategory(editId, payload);
        setEditId(null);
      } else {
        await api.adminCreateCategory(payload);
      }
      setForm(emptyForm);
      fetchCategories();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    await api.adminDeleteCategory(id);
    fetchCategories();
  };

  const inp = 'w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400';

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-slate-100">🗂️ Categories</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">{categories.length} total</p>
        </div>
        {editId && <button onClick={cancelEdit} className="text-sm text-gray-500 border border-gray-200 dark:border-slate-600 px-4 py-2 rounded-xl hover:border-gray-400">✕ Cancel Edit</button>}
      </div>

      {/* Form */}
      <div className={`bg-white dark:bg-slate-800 rounded-2xl border p-6 mb-6 ${editId ? 'border-orange-300 dark:border-orange-700' : 'border-gray-100 dark:border-slate-700'}`}>
        <h2 className="font-bold text-gray-900 dark:text-slate-100 mb-4">{editId ? '✏️ Update Category' : '+ Add Category'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Name *</label>
              <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inp} placeholder="e.g. Mobiles" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Slug</label>
              <input type="text" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="auto-generated" className={inp} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Icon (emoji)</label>
              <input type="text" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} placeholder="📱" className={inp} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Description</label>
              <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={inp} />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="rounded border-gray-300 text-orange-500 focus:ring-orange-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-slate-300">Active</span>
          </label>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors">
              {saving ? (editId ? 'Updating...' : 'Adding...') : (editId ? '✓ Update' : '+ Add Category')}
            </button>
            {editId && <button type="button" onClick={cancelEdit} className="text-sm text-gray-500 px-4 py-2.5 border border-gray-200 dark:border-slate-600 rounded-xl">Cancel</button>}
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <table className="w-full min-w-max">
            <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-700">
              <tr>
                {['Category', 'Slug', 'Products', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left p-4 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-400">Loading...</td></tr>
              ) : categories.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-400">No categories yet.</td></tr>
              ) : categories.map(cat => (
                <tr key={cat.id} className={`hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${editId === cat.id ? 'bg-orange-50 dark:bg-orange-900/10' : ''}`}>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{cat.icon || '📦'}</span>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-slate-100 text-sm">{cat.name}</p>
                        {cat.description && <p className="text-xs text-gray-400 dark:text-slate-500">{cat.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-xs text-gray-500 dark:text-slate-400">{cat.slug}</td>
                  <td className="p-4 text-sm text-gray-600 dark:text-slate-300">{cat.productCount || 0}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${cat.active ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'}`}>
                      {cat.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(cat)} className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium transition-colors">✏️ Edit</button>
                      <button onClick={() => handleDelete(cat.id, cat.name)} className="text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium transition-colors">🗑 Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
