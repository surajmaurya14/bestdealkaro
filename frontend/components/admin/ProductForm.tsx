'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { AffiliateLink, Spec } from '@/types';

interface Props {
  productId?: string;
}

const PLATFORMS = ['amazon', 'flipkart', 'meesho', 'myntra'];

export default function ProductForm({ productId }: Props) {
  const router = useRouter();
  const isEdit = !!productId;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    shortDesc: '',
    category: '',
    categoryId: '',
    brand: '',
    model: '',
    images: [''],
    tags: [''],
    featured: false,
    active: true,
    rating: 0,
    reviewCount: 0,
    metaTitle: '',
    metaDesc: '',
    specs: [{ key: '', value: '' }] as Spec[],
    affiliates: [] as AffiliateLink[],
  });

  useEffect(() => {
    api.getCategories().then((d) => setCategories(d.data || []));

    if (isEdit) {
      setLoading(true);
      // Admin endpoint — bypasses the public active=true filter and accepts ObjectID.
      api.adminGetProduct(productId!)
        .then((d) => {
          const p = d.data;
          if (!p) return;
          setForm({
            name: p.name,
            slug: p.slug,
            description: p.description,
            shortDesc: p.shortDesc || '',
            category: p.category,
            categoryId: p.categoryId || '',
            brand: p.brand || '',
            model: p.model || '',
            images: p.images?.length ? p.images : [''],
            tags: p.tags?.length ? p.tags : [''],
            featured: p.featured,
            active: p.active,
            rating: p.rating || 0,
            reviewCount: p.reviewCount || 0,
            metaTitle: p.metaTitle || '',
            metaDesc: p.metaDesc || '',
            specs: p.specs?.length ? p.specs : [{ key: '', value: '' }],
            affiliates: p.affiliates || [],
          });
        })
        .catch((err: any) => setError(err?.message || 'Could not load product'))
        .finally(() => setLoading(false));
    }
  }, [productId, isEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      images: form.images.filter(Boolean),
      tags: form.tags.filter(Boolean),
      specs: form.specs.filter((s) => s.key && s.value),
    };

    try {
      if (isEdit) {
        await api.adminUpdateProduct(productId!, payload);
      } else {
        await api.adminCreateProduct(payload);
      }
      router.push('/admin/products');
    } catch (err: any) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const addAffiliate = () => {
    setForm((f) => ({
      ...f,
      affiliates: [
        ...f.affiliates,
        {
          platform: 'amazon',
          originalUrl: '',
          affiliateUrl: '',
          price: 0,
          mrp: 0,
          discount: 0,
          availability: 'In Stock',
        } as AffiliateLink,
      ],
    }));
  };

  const updateAffiliate = (i: number, field: keyof AffiliateLink, value: any) => {
    setForm((f) => {
      const affiliates = [...f.affiliates];
      affiliates[i] = { ...affiliates[i], [field]: value };
      return { ...f, affiliates };
    });
  };

  const removeAffiliate = (i: number) => {
    setForm((f) => ({ ...f, affiliates: f.affiliates.filter((_, idx) => idx !== i) }));
  };

  if (loading) return <div className="text-center p-8">Loading...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Product' : 'Add Product'}</h1>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Product'}
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>}

      <div className="bg-white rounded-xl border p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">Basic Info</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. electronics"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Short Description (shown in SEO pages)</label>
            <input
              type="text"
              value={form.shortDesc}
              onChange={(e) => setForm((f) => ({ ...f, shortDesc: e.target.value }))}
              placeholder="2-3 sentence summary for buying guides"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model Number</label>
            <input
              type="text"
              value={form.model}
              onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={form.tags.join(', ')}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="gaming, budget, 5g"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rating (0-5)</label>
            <input
              type="number" min="0" max="5" step="0.1"
              value={form.rating || ''}
              onChange={(e) => setForm((f) => ({ ...f, rating: parseFloat(e.target.value) || 0 }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Review Count</label>
            <input
              type="number"
              value={form.reviewCount || ''}
              onChange={(e) => setForm((f) => ({ ...f, reviewCount: parseInt(e.target.value) || 0 }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meta Title (SEO)</label>
            <input
              type="text"
              value={form.metaTitle}
              onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description (SEO)</label>
            <input
              type="text"
              value={form.metaDesc}
              onChange={(e) => setForm((f) => ({ ...f, metaDesc: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Active</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Featured</span>
          </label>
        </div>
      </div>

      {/* Images */}
      <div className="bg-white rounded-xl border p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Images</h2>
        {form.images.map((img, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input
              type="url"
              value={img}
              onChange={(e) => {
                const imgs = [...form.images];
                imgs[i] = e.target.value;
                setForm((f) => ({ ...f, images: imgs }));
              }}
              placeholder="https://..."
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {form.images.length > 1 && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }))}
                className="text-red-500 hover:text-red-700 px-2"
              >✕</button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setForm((f) => ({ ...f, images: [...f.images, ''] }))}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          + Add Image
        </button>
      </div>

      {/* Specs */}
      <div className="bg-white rounded-xl border p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Specifications</h2>
        {form.specs.map((spec, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input
              type="text"
              value={spec.key}
              onChange={(e) => {
                const specs = [...form.specs];
                specs[i] = { ...specs[i], key: e.target.value };
                setForm((f) => ({ ...f, specs }));
              }}
              placeholder="e.g. RAM"
              className="w-1/3 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={spec.value}
              onChange={(e) => {
                const specs = [...form.specs];
                specs[i] = { ...specs[i], value: e.target.value };
                setForm((f) => ({ ...f, specs }));
              }}
              placeholder="e.g. 8GB"
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, specs: f.specs.filter((_, idx) => idx !== i) }))}
              className="text-red-500 hover:text-red-700 px-2"
            >✕</button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setForm((f) => ({ ...f, specs: [...f.specs, { key: '', value: '' }] }))}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          + Add Spec
        </button>
      </div>

      {/* Affiliates */}
      <div className="bg-white rounded-xl border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Affiliate Links</h2>
          <button type="button" onClick={addAffiliate} className="btn-primary text-sm py-1.5">
            + Add Platform
          </button>
        </div>
        {form.affiliates.map((aff, i) => (
          <div key={i} className="border rounded-xl p-4 mb-4 space-y-3">
            <div className="flex items-center justify-between">
              <select
                value={aff.platform}
                onChange={(e) => updateAffiliate(i, 'platform', e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <button type="button" onClick={() => removeAffiliate(i)} className="text-red-500 hover:text-red-700">
                Remove
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Original URL</label>
                <input
                  type="url"
                  value={aff.originalUrl}
                  onChange={(e) => updateAffiliate(i, 'originalUrl', e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Affiliate URL</label>
                <input
                  type="url"
                  value={aff.affiliateUrl}
                  onChange={(e) => updateAffiliate(i, 'affiliateUrl', e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Price (₹)</label>
                <input
                  type="number"
                  value={aff.price}
                  onChange={(e) => updateAffiliate(i, 'price', parseFloat(e.target.value) || 0)}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">MRP (₹) <span className="text-gray-400 font-normal">— strike-through price</span></label>
                <input
                  type="number"
                  value={aff.mrp ?? 0}
                  onChange={(e) => updateAffiliate(i, 'mrp', parseFloat(e.target.value) || 0)}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Discount %</label>
                <input
                  type="number"
                  value={aff.discount}
                  onChange={(e) => updateAffiliate(i, 'discount', parseFloat(e.target.value) || 0)}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-600 block mb-1">Availability</label>
                <input
                  type="text"
                  value={aff.availability}
                  onChange={(e) => updateAffiliate(i, 'availability', e.target.value)}
                  placeholder="In Stock"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 pb-8">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Product'}
        </button>
        <button type="button" onClick={() => router.push('/admin/products')} className="btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}
