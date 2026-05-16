'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

const PAGE_SIZE = 100;

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.adminListSubscribers({ page, limit: PAGE_SIZE })
      .then((d) => {
        setSubscribers(d.data || []);
        setTotal(d.total || 0);
      })
      .finally(() => setLoading(false));
  }, [page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const filtered = subscribers.filter(s =>
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = subscribers.filter(s => s.active).length;

  const exportCSV = () => {
    const q = (v: any) => {
      const s = v == null ? '' : String(v);
      if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    };
    const csv = ['Email,Status,Subscribed At', ...subscribers.map(s => [
      q(s.email),
      q(s.active ? 'Active' : 'Unsubscribed'),
      q(s.subscribedAt ? new Date(s.subscribedAt).toLocaleDateString('en-IN') : ''),
    ].join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'subscribers.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">📬 Newsletter Subscribers</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{total.toLocaleString('en-IN')} total · page {page} of {totalPages}</p>
        </div>
        <button
          onClick={exportCSV}
          className="bg-green-600 hover:bg-green-700 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors"
        >
          ⬇ Export Page
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total (all pages)', value: total, color: 'text-blue-600' },
          { label: 'Active (this page)', value: activeCount, color: 'text-green-600' },
          { label: 'Unsubscribed (this page)', value: subscribers.length - activeCount, color: 'text-gray-500' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl p-4 text-center">
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by email..."
          className="input-base max-w-sm"
        />
      </div>

      {loading ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center text-gray-500 dark:text-slate-400">Loading...</div>
      ) : (
        <div className="overflow-x-auto"><div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-900">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">#</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Email</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Subscribed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-400 dark:text-slate-500">
                    {search ? 'No matching subscribers' : 'No subscribers yet'}
                  </td>
                </tr>
              ) : filtered.map((s, i) => (
                <tr key={s.id || i} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 dark:text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-slate-200">{s.email}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${s.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-slate-400'}`}>
                      {s.active ? '✓ Active' : 'Unsubscribed'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-slate-400">
                    {new Date(s.subscribedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-700 text-xs text-gray-400 dark:text-slate-500">
              Showing {filtered.length} of {subscribers.length} on this page · {total.toLocaleString('en-IN')} total
            </div>
          )}
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          >
            ← Prev
          </button>
          <span className="text-sm text-gray-500 dark:text-slate-400">Page {page} of {totalPages}</span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
