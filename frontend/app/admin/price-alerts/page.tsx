'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function AdminPriceAlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'triggered'>('all');

  useEffect(() => {
    api.adminListPriceAlerts()
      .then((d) => setAlerts(d.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = alerts.filter(a => {
    const matchesSearch = !search || a.email?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && a.active && !a.triggered) ||
      (filter === 'triggered' && a.triggered);
    return matchesSearch && matchesFilter;
  });

  const activeCount = alerts.filter(a => a.active && !a.triggered).length;
  const triggeredCount = alerts.filter(a => a.triggered).length;

  const deleteByEmail = async (email: string) => {
    if (!confirm(`Delete all alerts for ${email}?`)) return;
    try {
      await api.adminDeleteAlertsByEmail(email);
      setAlerts(prev => prev.filter(a => a.email !== email));
    } catch {
      alert('Failed to delete alerts');
    }
  };

  const exportCSV = () => {
    const q = (v: any) => {
      const s = v == null ? '' : String(v);
      // RFC 4180 — wrap in quotes if the value contains comma, quote or newline,
      // and escape embedded quotes by doubling them.
      if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    };
    const csv = ['Email,Product ID,Target Price,Platform,Status,Created At',
      ...alerts.map(a => [
        q(a.email),
        q(a.productId),
        q(a.targetPrice > 0 ? a.targetPrice : 'any drop'),
        q(a.platform || 'Any'),
        q(a.triggered ? 'Triggered' : a.active ? 'Active' : 'Inactive'),
        q(new Date(a.createdAt).toLocaleDateString('en-IN')),
      ].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'price-alerts.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">🔔 Price Alerts</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            {activeCount} active · {triggeredCount} triggered · {alerts.length} total
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="bg-green-600 hover:bg-green-700 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors"
        >
          ⬇ Export CSV
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Alerts', value: alerts.length, color: 'text-blue-600' },
          { label: 'Active', value: activeCount, color: 'text-green-600' },
          { label: 'Triggered', value: triggeredCount, color: 'text-orange-500' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl p-4 text-center">
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by email..."
          className="input-base max-w-xs"
        />
        <div className="flex gap-2">
          {(['all', 'active', 'triggered'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-colors ${filter === f ? 'bg-orange-500 text-white' : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center text-gray-500 dark:text-slate-400">Loading...</div>
      ) : (
        <div className="overflow-x-auto"><div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-900">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Email</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Target Price</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Platform</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-slate-400">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-400 dark:text-slate-500">No alerts found</td>
                </tr>
              ) : filtered.map((a, i) => (
                <tr key={a.id || i} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-slate-200">{a.email}</td>
                  <td className="px-4 py-3 text-green-600 font-bold">
                    {a.targetPrice > 0 ? `₹${a.targetPrice.toLocaleString('en-IN')}` : '— any drop'}
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-slate-400 capitalize">{a.platform || 'Any'}</td>
                  <td className="px-4 py-3">
                    {a.triggered ? (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700">✓ Triggered</span>
                    ) : a.active ? (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-700">● Active</span>
                    ) : (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">Inactive</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-slate-400">
                    {new Date(a.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => deleteByEmail(a.email)}
                      className="text-xs text-red-500 hover:text-red-700 font-semibold hover:underline"
                      title="Delete all alerts for this email"
                    >
                      🗑 Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-700 text-xs text-gray-400 dark:text-slate-500">
              Showing {filtered.length} of {alerts.length} alerts
            </div>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
