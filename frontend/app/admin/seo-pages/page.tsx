'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { SEOPage, FAQ } from '@/types';

const DEFAULT_PAGE: Omit<SEOPage, 'id' | 'createdAt' | 'viewCount'> = {
  title: '',
  slug: '',
  heading: '',
  description: '',
  intro: '',
  category: '',
  maxPrice: 0,
  minPrice: 0,
  tags: [],
  brand: '',
  sort: 'rating',
  productIds: [],
  metaTitle: '',
  metaDesc: '',
  faqs: [],
  active: true,
};

const SORT_OPTIONS = [
  { value: 'rating', label: 'Best Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
];

export default function AdminSEOPagesPage() {
  const [pages, setPages] = useState<SEOPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SEOPage | null>(null);
  const [form, setForm] = useState<any>(DEFAULT_PAGE);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [productIdsInput, setProductIdsInput] = useState('');
  const [faqInput, setFaqInput] = useState({ question: '', answer: '' });
  const [search, setSearch] = useState('');

  const fetchPages = async () => {
    setLoading(true);
    try {
      const data = await api.adminGetSEOPages();
      setPages(data.data || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchPages(); }, []);

  const openNew = () => {
    setEditing(null);
    const f = { ...DEFAULT_PAGE };
    setForm(f);
    setTagsInput('');
    setProductIdsInput('');
    setShowForm(true);
    setError('');
  };

  const openEdit = (p: SEOPage) => {
    setEditing(p);
    setForm({ ...p });
    setTagsInput((p.tags || []).join(', '));
    setProductIdsInput((p.productIds || []).join('\n'));
    setShowForm(true);
    setError('');
  };

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const payload = {
        ...form,
        tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
        productIds: productIdsInput.split('\n').map(t => t.trim()).filter(Boolean),
        slug: form.slug || generateSlug(form.title),
        metaTitle: form.metaTitle || form.title,
        metaDesc: form.metaDesc || form.description,
        maxPrice: parseFloat(form.maxPrice) || 0,
        minPrice: parseFloat(form.minPrice) || 0,
      };
      if (editing) {
        await api.adminUpdateSEOPage(editing.id, payload);
      } else {
        await api.adminCreateSEOPage(payload);
      }
      setShowForm(false);
      fetchPages();
    } catch (err: any) {
      setError(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this SEO page?')) return;
    await api.adminDeleteSEOPage(id);
    fetchPages();
  };

  const addFAQ = () => {
    if (!faqInput.question || !faqInput.answer) return;
    setForm((f: any) => ({ ...f, faqs: [...(f.faqs || []), { ...faqInput }] }));
    setFaqInput({ question: '', answer: '' });
  };

  const removeFAQ = (idx: number) => {
    setForm((f: any) => ({ ...f, faqs: f.faqs.filter((_: any, i: number) => i !== idx) }));
  };

  const inputCls = 'w-full border border-gray-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-orange-400';

  const filtered = pages.filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.slug.includes(search));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">SEO Pages ({pages.length})</h1>
        <button onClick={openNew} className="btn-primary">+ Create SEO Page</button>
      </div>

      {!showForm && (
        <>
          <div className="mb-4">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search SEO pages..."
              className="border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2 text-sm w-72 focus:outline-none focus:ring-1 focus:ring-orange-400 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>
          {loading ? (
            <div className="space-y-2">{Array.from({length: 5}).map((_,i) => <div key={i} className="bg-white dark:bg-slate-800 rounded-xl h-16 animate-pulse border" />)}</div>
          ) : (
            <div className="space-y-2">
              {filtered.map(p => (
                <div key={p.id} className="bg-white dark:bg-slate-800 rounded-xl border dark:border-slate-700 px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900 dark:text-slate-100 text-sm">{p.title}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${p.active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-slate-400'}`}>
                        {p.active ? 'Active' : 'Draft'}
                      </span>
                      {p.viewCount > 0 && <span className="text-xs text-gray-400">👁 {p.viewCount.toLocaleString()}</span>}
                    </div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">/best/{p.slug}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a href={`/best/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">Preview ↗</a>
                    <button onClick={() => openEdit(p)} className="btn-secondary text-xs py-1.5">Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">Delete</button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && <div className="text-center py-12 text-gray-400">No SEO pages yet. Create your first one!</div>}
            </div>
          )}
        </>
      )}

      {/* Form */}
      {showForm && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border dark:border-slate-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">{editing ? 'Edit SEO Page' : 'Create New SEO Page'}</h2>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 text-2xl leading-none">×</button>
          </div>

          {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Page Title *</label>
                <input value={form.title} onChange={e => {
                  const title = e.target.value;
                  setForm((f: any) => ({ ...f, title, slug: f.slug || generateSlug(title) }));
                }} required className={inputCls} placeholder="Best Laptops Under ₹50,000" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">URL Slug</label>
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-400">/best/</span>
                  <input value={form.slug} onChange={e => setForm((f: any) => ({...f, slug: e.target.value}))} className={`${inputCls} flex-1`} placeholder="best-laptops-under-50000" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">H1 Heading</label>
              <input value={form.heading} onChange={e => setForm((f: any) => ({...f, heading: e.target.value}))} className={inputCls} placeholder="Best Laptops Under ₹50,000 in India (2025)" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Short Description</label>
              <textarea value={form.description} onChange={e => setForm((f: any) => ({...f, description: e.target.value}))} className={`${inputCls} h-16 resize-none`} placeholder="Brief description for the page..." />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Long Intro (SEO Content)</label>
              <textarea value={form.intro} onChange={e => setForm((f: any) => ({...f, intro: e.target.value}))} className={`${inputCls} h-28 resize-none`} placeholder="Detailed intro with keywords for SEO..." />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Category</label>
                <input value={form.category} onChange={e => setForm((f: any) => ({...f, category: e.target.value}))} className={inputCls} placeholder="laptops" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Brand</label>
                <input value={form.brand} onChange={e => setForm((f: any) => ({...f, brand: e.target.value}))} className={inputCls} placeholder="Samsung" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Min Price ₹</label>
                <input type="number" value={form.minPrice} onChange={e => setForm((f: any) => ({...f, minPrice: e.target.value}))} className={inputCls} placeholder="0" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Max Price ₹</label>
                <input type="number" value={form.maxPrice} onChange={e => setForm((f: any) => ({...f, maxPrice: e.target.value}))} className={inputCls} placeholder="50000" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Sort Products By</label>
                <select value={form.sort} onChange={e => setForm((f: any) => ({...f, sort: e.target.value}))} className={inputCls}>
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Tags (comma-separated)</label>
                <input value={tagsInput} onChange={e => setTagsInput(e.target.value)} className={inputCls} placeholder="budget, gaming, student" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Manual Product IDs (one per line, overrides filters)</label>
              <textarea value={productIdsInput} onChange={e => setProductIdsInput(e.target.value)} className={`${inputCls} h-20 resize-none font-mono text-xs`} placeholder="65a1b2c3d4e5f6a7b8c9d0e1&#10;65a1b2c3d4e5f6a7b8c9d0e2" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Meta Title</label>
                <input value={form.metaTitle} onChange={e => setForm((f: any) => ({...f, metaTitle: e.target.value}))} className={inputCls} placeholder="Best Laptops Under ₹50,000 — BestDealKaro" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1">Meta Description</label>
                <input value={form.metaDesc} onChange={e => setForm((f: any) => ({...f, metaDesc: e.target.value}))} className={inputCls} placeholder="Top 10 laptops under 50000..." />
              </div>
            </div>

            {/* FAQs */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-2">FAQs (for Schema Markup)</label>
              {(form.faqs || []).map((faq: FAQ, idx: number) => (
                <div key={idx} className="bg-gray-50 dark:bg-slate-700 rounded-lg p-3 mb-2 flex gap-3">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-700 dark:text-slate-300 mb-0.5">Q: {faq.question}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{faq.answer}</p>
                  </div>
                  <button type="button" onClick={() => removeFAQ(idx)} className="text-red-400 hover:text-red-600 text-sm flex-shrink-0">×</button>
                </div>
              ))}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                <input value={faqInput.question} onChange={e => setFaqInput(f => ({...f, question: e.target.value}))} className={inputCls} placeholder="FAQ Question" />
                <div className="flex gap-2">
                  <input value={faqInput.answer} onChange={e => setFaqInput(f => ({...f, answer: e.target.value}))} className={`${inputCls} flex-1`} placeholder="FAQ Answer" />
                  <button type="button" onClick={addFAQ} className="btn-secondary text-sm px-3 whitespace-nowrap">+ Add</button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={e => setForm((f: any) => ({...f, active: e.target.checked}))} className="rounded" />
                <span className="text-sm font-medium text-gray-700 dark:text-slate-300">Active (published)</span>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : editing ? 'Update Page' : 'Create Page'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              {editing && (
                <a href={`/best/${editing.slug}`} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  Preview ↗
                </a>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
