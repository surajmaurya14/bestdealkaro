'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

interface Review {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  helpful: number;
  createdAt: string;
}

interface ReviewMeta {
  averageRating: number;
  totalReviews: number;
}

interface Props {
  productSlug: string;
  productName: string;
}

function StarDisplay({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-base';
  return (
    <span className={sz} aria-label={`${rating} out of 5 stars`}>
      {[1,2,3,4,5].map(i => (
        <span key={i} className={i <= rating ? 'text-yellow-400' : 'text-gray-300 dark:text-slate-600'}>★</span>
      ))}
    </span>
  );
}

function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(i => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className={`text-2xl transition-colors ${i <= (hover || value) ? 'text-yellow-400' : 'text-gray-300 dark:text-slate-600'} hover:text-yellow-400`}
          aria-label={`Rate ${i} star${i > 1 ? 's' : ''}`}
        >★</button>
      ))}
    </div>
  );
}

function RatingBar({ stars, count, total }: { stars: number; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-gray-500 dark:text-slate-400 w-4 text-right">{stars}</span>
      <span className="text-yellow-400 text-xs">★</span>
      <div className="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
        <div className="bg-yellow-400 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-gray-400 dark:text-slate-500 w-8 text-xs">{pct}%</span>
    </div>
  );
}

export default function ProductReviews({ productSlug, productName }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<ReviewMeta>({ averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [form, setForm] = useState({
    authorName: '',
    authorEmail: '',
    rating: 5,
    title: '',
    body: '',
  });
  const [helpfulClicked, setHelpfulClicked] = useState<Set<string>>(new Set());

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getReviews(productSlug);
      setReviews(data.data || []);
      setMeta(data.meta || { averageRating: 0, totalReviews: 0 });
    } catch { /* silently fail */ }
    finally { setLoading(false); }
  }, [productSlug]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  // Rating distribution
  const distribution = [5,4,3,2,1].map(stars => ({
    stars,
    count: reviews.filter(r => r.rating === stars).length,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.authorName || !form.authorEmail || !form.body || form.rating < 1) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await api.submitReview({ ...form, productSlug });
      setSubmitted(true);
      setShowForm(false);
      setForm({ authorName: '', authorEmail: '', rating: 5, title: '', body: '' });
    } catch (err: any) {
      setSubmitError(err?.message || 'Could not submit your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const markHelpful = async (id: string) => {
    if (helpfulClicked.has(id)) return;
    try {
      await api.markReviewHelpful(id);
      setHelpfulClicked(prev => new Set([...prev, id]));
      setReviews(prev => prev.map(r => r.id === id ? { ...r, helpful: r.helpful + 1 } : r));
    } catch { /* ignore */ }
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-black text-gray-900 dark:text-slate-100">
          ⭐ Customer Reviews
          {meta.totalReviews > 0 && (
            <span className="text-base font-normal text-gray-400 dark:text-slate-500 ml-2">({meta.totalReviews})</span>
          )}
        </h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors"
          >
            ✍️ Write a Review
          </button>
        )}
      </div>

      {/* Rating Summary */}
      {meta.totalReviews > 0 && (
        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="text-center flex-shrink-0">
              <p className="text-6xl font-black text-gray-900 dark:text-slate-100">{meta.averageRating.toFixed(1)}</p>
              <StarDisplay rating={Math.round(meta.averageRating)} size="lg" />
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">{meta.totalReviews} review{meta.totalReviews !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex-1 w-full space-y-1.5">
              {distribution.map(d => (
                <RatingBar key={d.stars} stars={d.stars} count={d.count} total={meta.totalReviews} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Success message */}
      {submitted && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mb-6 text-green-800 dark:text-green-300 text-sm font-medium">
          🎉 Thank you! Your review has been submitted and will appear after moderation.
        </div>
      )}

      {/* Review Form */}
      {showForm && (
        <div className="bg-white dark:bg-slate-800 border border-orange-200 dark:border-orange-800 rounded-2xl p-6 mb-6">
          <h3 className="font-black text-gray-900 dark:text-slate-100 text-lg mb-5">
            Review: <span className="text-orange-500">{productName}</span>
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Your Rating *</label>
              <StarInput value={form.rating} onChange={v => setForm(f => ({ ...f, rating: v }))} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Name *</label>
                <input
                  type="text" required placeholder="Your name"
                  value={form.authorName} onChange={e => setForm(f => ({ ...f, authorName: e.target.value }))}
                  className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Email * <span className="text-gray-400 font-normal">(won't be shown)</span></label>
                <input
                  type="email" required placeholder="your@email.com"
                  value={form.authorEmail} onChange={e => setForm(f => ({ ...f, authorEmail: e.target.value }))}
                  className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Title</label>
              <input
                type="text" placeholder="Summarize your experience"
                value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">Review *</label>
              <textarea
                required rows={4} placeholder="Share your experience with this product..."
                value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
              />
            </div>
            {submitError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5 text-sm text-red-700 dark:text-red-400">
                {submitError}
              </div>
            )}
            <div className="flex gap-3">
              <button
                type="submit" disabled={submitting}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl transition-colors text-sm"
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
              <button
                type="button" onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-slate-400 text-sm font-medium px-4 py-2.5"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-100 dark:bg-slate-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-10 text-center">
          <p className="text-4xl mb-3">⭐</p>
          <p className="text-gray-500 dark:text-slate-400 font-medium">No reviews yet. Be the first to review this product!</p>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-4 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-5 py-2 rounded-xl transition-colors"
            >
              Write First Review
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review.id} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-400 rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                    {review.authorName[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-slate-100 text-sm">{review.authorName}</p>
                    <StarDisplay rating={review.rating} size="sm" />
                  </div>
                </div>
                <span className="text-xs text-gray-400 dark:text-slate-500">{formatDate(review.createdAt)}</span>
              </div>
              {review.title && <p className="font-semibold text-gray-900 dark:text-slate-100 text-sm mb-1">{review.title}</p>}
              <p className="text-gray-600 dark:text-slate-400 text-sm leading-relaxed">{review.body}</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => markHelpful(review.id)}
                  disabled={helpfulClicked.has(review.id)}
                  className={`text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
                    helpfulClicked.has(review.id)
                      ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400 cursor-default'
                      : 'border-gray-200 dark:border-slate-600 text-gray-500 dark:text-slate-400 hover:border-orange-300 hover:text-orange-600'
                  }`}
                >
                  👍 Helpful {review.helpful > 0 && `(${review.helpful})`}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
