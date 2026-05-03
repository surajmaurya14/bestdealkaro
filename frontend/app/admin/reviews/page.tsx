'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface Review {
  id: string;
  productSlug: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  title: string;
  body: string;
  approved: boolean;
  helpful: number;
  createdAt: string;
}

function Stars({ rating }: { rating: number }) {
  return <span>{[1,2,3,4,5].map(i => <span key={i} className={i <= rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>)}</span>;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('pending');

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const data = await api.adminGetReviews();
      setReviews(data.data || []);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReviews(); }, []);

  const approve = async (id: string) => {
    await api.adminApproveReview(id);
    setReviews(prev => prev.map(r => r.id === id ? { ...r, approved: true } : r));
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    await api.adminDeleteReview(id);
    setReviews(prev => prev.filter(r => r.id !== id));
  };

  const filtered = reviews.filter(r =>
    filter === 'all' ? true : filter === 'pending' ? !r.approved : r.approved
  );

  const pendingCount = reviews.filter(r => !r.approved).length;
  const approvedCount = reviews.filter(r => r.approved).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-slate-100">⭐ Reviews Moderation</h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Approve or delete customer reviews</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Reviews', value: reviews.length, color: 'text-gray-900 dark:text-slate-100' },
          { label: 'Pending Approval', value: pendingCount, color: 'text-orange-600' },
          { label: 'Published', value: approvedCount, color: 'text-green-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-4 text-center">
            <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {(['pending', 'approved', 'all'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors capitalize ${
              filter === f ? 'bg-orange-500 text-white' : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:border-orange-300'
            }`}
          >
            {f} {f === 'pending' && pendingCount > 0 && <span className="ml-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pendingCount}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 dark:bg-slate-800 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-12 text-center">
          <p className="text-gray-400 dark:text-slate-500">No {filter === 'all' ? '' : filter} reviews found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(review => (
            <div key={review.id} className={`bg-white dark:bg-slate-800 rounded-xl border p-5 ${
              review.approved ? 'border-green-100 dark:border-green-900/30' : 'border-orange-100 dark:border-orange-900/30'
            }`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-bold text-gray-900 dark:text-slate-100 text-sm">{review.authorName}</span>
                    <span className="text-xs text-gray-400 dark:text-slate-500">{review.authorEmail}</span>
                    <Stars rating={review.rating} />
                    {review.approved
                      ? <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">Published</span>
                      : <span className="text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 px-2 py-0.5 rounded-full font-medium">Pending</span>
                    }
                  </div>
                  <p className="text-xs text-blue-500 dark:text-blue-400 mb-2 truncate">/{review.productSlug}</p>
                  {review.title && <p className="font-semibold text-gray-800 dark:text-slate-200 text-sm mb-1">{review.title}</p>}
                  <p className="text-gray-600 dark:text-slate-400 text-sm leading-relaxed">{review.body}</p>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {!review.approved && (
                    <button
                      onClick={() => approve(review.id)}
                      className="bg-green-500 hover:bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                    >
                      ✓ Approve
                    </button>
                  )}
                  <button
                    onClick={() => remove(review.id)}
                    className="bg-red-50 hover:bg-red-500 text-red-600 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 hover:border-red-500 transition-all"
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
