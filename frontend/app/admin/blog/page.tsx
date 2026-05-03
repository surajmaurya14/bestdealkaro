'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { BlogPost } from '@/types';

const EMPTY: Partial<BlogPost> & { authorName?: string; readTimeMin?: number } = {
  title: '', slug: '', excerpt: '', content: '', coverImage: '',
  category: 'deals', tags: [], featured: false, published: false,
  metaTitle: '', metaDesc: '', authorName: 'BestDealKaro Team', readTimeMin: 5,
};

const CATEGORIES = ['deals', 'guides', 'reviews', 'news'];

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const d = await api.adminGetBlogPosts();
      setPosts(d.data || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchPosts(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY });
    setTagsInput('');
    setShowForm(true); setError('');
  };

  const openEdit = (p: BlogPost) => {
    setEditing(p);
    setForm({ ...p });
    setTagsInput((p.tags || []).join(', '));
    setShowForm(true); setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    const payload = {
      ...form,
      tags: tagsInput.split(',').map((t: string) => t.trim()).filter(Boolean),
    };
    try {
      if (editing) {
        await api.adminUpdateBlogPost(editing.id, payload);
      } else {
        await api.adminCreateBlogPost(payload);
      }
      setShowForm(false);
      fetchPosts();
    } catch (err: any) {
      setError(err.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post?')) return;
    await api.adminDeleteBlogPost(id);
    fetchPosts();
  };

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">📖 Blog Posts</h1>
          <p className="text-gray-500 text-sm mt-0.5">{posts.length} posts total</p>
        </div>
        <div className="flex gap-3">
          <Link href="/blog" target="_blank" className="text-blue-600 border border-blue-200 text-sm font-medium px-4 py-2 rounded-xl hover:bg-blue-50">
            View Blog ↗
          </Link>
          <button onClick={openNew} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl transition-colors">
            + New Post
          </button>
        </div>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 overflow-y-auto">
          <div className="min-h-full flex items-start justify-center p-4 pt-8">
            <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl">
              <div className="p-6 border-b flex items-center justify-between">
                <h2 className="text-xl font-bold">{editing ? 'Edit Post' : 'New Blog Post'}</h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700 text-2xl">✕</button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                    <input required value={form.title} onChange={e => f('title', e.target.value)}
                      placeholder="Post title" className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Slug (auto if blank)</label>
                    <input value={form.slug} onChange={e => f('slug', e.target.value)}
                      placeholder="url-friendly-slug" className="w-full border rounded-xl px-3 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select value={form.category} onChange={e => f('category', e.target.value)}
                      className="w-full border rounded-xl px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-400 outline-none">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
                    <textarea value={form.excerpt} onChange={e => f('excerpt', e.target.value)}
                      rows={2} placeholder="Brief summary shown on listing pages..."
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-400 outline-none resize-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Content (HTML supported)</label>
                    <textarea value={form.content} onChange={e => f('content', e.target.value)}
                      rows={10} placeholder="Write your article content here. HTML tags are supported."
                      className="w-full border rounded-xl px-3 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-400 outline-none resize-y" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image URL</label>
                    <input type="url" value={form.coverImage} onChange={e => f('coverImage', e.target.value)}
                      placeholder="https://..." className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                    <input value={tagsInput} onChange={e => setTagsInput(e.target.value)}
                      placeholder="deals, mobile, amazon" className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meta Title</label>
                    <input value={form.metaTitle} onChange={e => f('metaTitle', e.target.value)}
                      placeholder="SEO title (leave blank to use post title)"
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
                    <input value={form.metaDesc} onChange={e => f('metaDesc', e.target.value)}
                      placeholder="SEO description (leave blank to use excerpt)"
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                </div>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.featured} onChange={e => f('featured', e.target.checked)} className="w-4 h-4 accent-blue-600" />
                    <span className="text-sm font-medium text-gray-700">⭐ Featured</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.published} onChange={e => f('published', e.target.checked)} className="w-4 h-4 accent-blue-600" />
                    <span className="text-sm font-medium text-gray-700">✅ Published</span>
                  </label>
                </div>
                {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50">
                    {saving ? 'Saving...' : (editing ? 'Update Post' : 'Publish Post')}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    className="px-6 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Post list */}
      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-lg font-semibold text-gray-700 mb-2">No blog posts yet</p>
          <p className="text-gray-500 text-sm mb-5">Blog posts help with SEO and user engagement.</p>
          <button onClick={openNew} className="bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl">+ Write First Post</button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 text-left">
              <tr>
                {['Title', 'Category', 'Status', 'Views', 'Date', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {posts.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {p.featured && <span className="text-yellow-500">⭐</span>}
                      <span className="text-sm font-medium text-gray-900 line-clamp-1 max-w-xs">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{p.category}</span></td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${p.published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {p.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.viewCount?.toLocaleString() || 0}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link href={`/blog/${p.slug}`} target="_blank" className="text-gray-500 hover:text-gray-700 text-sm">View</Link>
                      <button onClick={() => openEdit(p)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                      <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
