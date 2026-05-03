'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Coupon } from '@/types';

const EMPTY: Partial<Coupon> = {
  code: '', title: '', description: '', platform: 'amazon',
  discount: '', minOrder: 0, maxDiscount: 0, verified: true, active: true, affiliateUrl: '',
};

const PLATFORMS = ['amazon', 'flipkart', 'meesho', 'myntra', 'all'];
const PLATFORM_ICONS: Record<string, string> = {
  amazon: '🛍️', flipkart: '⭐', meesho: '🎀', myntra: '👗', all: '🏷️',
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const d = await api.adminGetCoupons();
      setCoupons(d.data || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setShowForm(true); setError(''); };
  const openEdit = (c: Coupon) => { setEditing(c); setForm({ ...c }); setShowForm(true); setError(''); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      if (editing) {
        await api.adminUpdateCoupon(editing.id, form);
      } else {
        await api.adminCreateCoupon(form);
      }
      setShowForm(false);
      fetchCoupons();
    } catch (err: any) {
      setError(err.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    await api.adminDeleteCoupon(id);
    fetchCoupons();
  };

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">🏷️ Coupons</h1>
          <p className="text-gray-500 text-sm mt-0.5">{coupons.length} total coupons</p>
        </div>
        <button onClick={openNew} className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2 rounded-xl transition-colors">
          + New Coupon
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 overflow-y-auto">
          <div className="min-h-full flex items-start justify-center p-4 pt-16">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl">
              <div className="p-6 border-b flex items-center justify-between">
                <h2 className="text-xl font-bold">{editing ? 'Edit Coupon' : 'New Coupon'}</h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">✕</button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code *</label>
                    <input required value={form.code} onChange={e => f('code', e.target.value.toUpperCase())}
                      placeholder="SAVE20" className="w-full border rounded-xl px-3 py-2.5 text-sm font-mono uppercase focus:ring-2 focus:ring-orange-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Platform *</label>
                    <select value={form.platform} onChange={e => f('platform', e.target.value)}
                      className="w-full border rounded-xl px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-orange-400 outline-none">
                      {PLATFORMS.map(p => <option key={p} value={p}>{PLATFORM_ICONS[p]} {p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input required value={form.title} onChange={e => f('title', e.target.value)}
                    placeholder="e.g. Flat 20% OFF on Electronics" className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea value={form.description} onChange={e => f('description', e.target.value)}
                    rows={2} placeholder="Additional details about this coupon..."
                    className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none resize-none" />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount Label</label>
                    <input value={form.discount} onChange={e => f('discount', e.target.value)}
                      placeholder="20% OFF" className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Min Order (₹)</label>
                    <input type="number" value={form.minOrder} onChange={e => f('minOrder', +e.target.value)}
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Discount (₹)</label>
                    <input type="number" value={form.maxDiscount} onChange={e => f('maxDiscount', +e.target.value)}
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Affiliate URL</label>
                    <input type="url" value={form.affiliateUrl} onChange={e => f('affiliateUrl', e.target.value)}
                      placeholder="https://..." className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expires At</label>
                    <input type="date" value={form.expiresAt ? new Date(form.expiresAt).toISOString().split('T')[0] : ''}
                      onChange={e => f('expiresAt', e.target.value ? new Date(e.target.value).toISOString() : null)}
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none" />
                  </div>
                </div>

                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.verified} onChange={e => f('verified', e.target.checked)} className="w-4 h-4 accent-orange-500" />
                    <span className="text-sm font-medium text-gray-700">✓ Verified Coupon</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.active} onChange={e => f('active', e.target.checked)} className="w-4 h-4 accent-orange-500" />
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </label>
                </div>

                {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50">
                    {saving ? 'Saving...' : (editing ? 'Update Coupon' : 'Create Coupon')}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Coupon list */}
      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading...</div>
      ) : coupons.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border">
          <p className="text-4xl mb-3">🏷️</p>
          <p className="text-lg font-semibold text-gray-700 mb-2">No coupons yet</p>
          <p className="text-gray-500 text-sm mb-5">Add your first coupon to start showing deals to users.</p>
          <button onClick={openNew} className="bg-orange-500 text-white font-bold px-6 py-2.5 rounded-xl">+ Add Coupon</button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 text-left">
              <tr>
                {['Code', 'Title', 'Platform', 'Discount', 'Usage', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {coupons.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <code className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-xs font-bold">{c.code}</code>
                      {c.verified && <span className="text-green-600 text-xs">✓</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">{c.title}</td>
                  <td className="px-4 py-3 text-sm">{PLATFORM_ICONS[c.platform]} {c.platform}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-green-600">{c.discount}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{c.usageCount?.toLocaleString() || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${c.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {c.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                      <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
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
