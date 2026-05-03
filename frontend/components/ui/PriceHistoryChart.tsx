'use client';

import { useState } from 'react';
import { PriceHistory } from '@/types';

interface PricePoint {
  date: string;
  price: number;
  platform: string;
}

interface Props {
  productName: string;
  currentPrice: number;
  mrp?: number;
  platform?: string;
  priceHistory?: PriceHistory[];
}

function generateMockHistory(currentPrice: number, days = 30): PricePoint[] {
  const points: PricePoint[] = [];
  let price = currentPrice * 1.15;
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const variation = (Math.random() - 0.5) * currentPrice * 0.08;
    price = Math.max(currentPrice * 0.95, Math.min(currentPrice * 1.25, price + variation));
    if (i === 0) price = currentPrice;
    points.push({
      date: date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      price: Math.round(price),
      platform: 'Amazon',
    });
  }
  return points;
}

export default function PriceHistoryChart({ productName, currentPrice, mrp = 0, platform, priceHistory }: Props) {
  const [period, setPeriod] = useState<7 | 30 | 90>(30);

  if (currentPrice <= 0) return null;

  // Use real price history if available, otherwise generate mock data
  let history: PricePoint[];
  if (priceHistory && priceHistory.length > 1) {
    history = priceHistory
      .filter(h => !platform || h.platform === platform)
      .slice(-period)
      .map(h => ({
        date: new Date(h.recordedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        price: h.price,
        platform: h.platform,
      }));
    // If after filtering by platform we have fewer than 2 points, use all platforms
    if (history.length < 2) {
      history = priceHistory.slice(-period).map(h => ({
        date: new Date(h.recordedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        price: h.price,
        platform: h.platform,
      }));
    }
  } else {
    history = generateMockHistory(currentPrice, period);
  }

  const prices = history.map(h => h.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;
  const hasRealData = priceHistory && priceHistory.length > 1;

  const discount = mrp > 0 ? Math.round(((mrp - currentPrice) / mrp) * 100) : 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-bold text-gray-900 dark:text-slate-100 text-base">
            📈 Price History {!hasRealData && <span className="text-xs font-normal text-gray-400 dark:text-slate-500">(estimated)</span>}
          </h3>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{productName}</p>
        </div>
        <div className="flex gap-1">
          {([7, 30, 90] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                period === p
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            >
              {p}D
            </button>
          ))}
        </div>
      </div>

      {/* Price stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-0.5">Lowest</p>
          <p className="font-black text-red-600 dark:text-red-400 text-sm">₹{minPrice.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-0.5">Current</p>
          <p className="font-black text-blue-600 dark:text-blue-400 text-sm">₹{currentPrice.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-gray-50 dark:bg-slate-700 rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-0.5">Highest</p>
          <p className="font-black text-gray-700 dark:text-slate-200 text-sm">₹{maxPrice.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="relative h-32 flex items-end gap-px overflow-hidden">
        {history.map((point, i) => {
          const heightPct = ((point.price - minPrice) / priceRange) * 70 + 15;
          const isCurrent = i === history.length - 1;
          return (
            <div
              key={i}
              className="flex-1 group relative cursor-default"
              style={{ height: '100%', display: 'flex', alignItems: 'flex-end' }}
            >
              <div
                className={`w-full rounded-t transition-all ${
                  isCurrent
                    ? 'bg-blue-500 dark:bg-blue-400'
                    : point.price === minPrice
                    ? 'bg-green-400 dark:bg-green-500'
                    : 'bg-blue-200 dark:bg-blue-700 group-hover:bg-blue-400 dark:group-hover:bg-blue-500'
                }`}
                style={{ height: `${heightPct}%` }}
              />
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                ₹{point.price.toLocaleString('en-IN')}
                <br />
                <span className="text-gray-400">{point.date}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-gray-400 dark:text-slate-500">{history[0]?.date}</span>
        <span className="text-xs text-gray-400 dark:text-slate-500">Today</span>
      </div>

      {discount > 0 && (
        <div className="mt-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl px-4 py-2 text-sm text-green-700 dark:text-green-400 font-semibold text-center">
          🎉 {discount}% OFF from MRP ₹{mrp.toLocaleString('en-IN')}
        </div>
      )}
    </div>
  );
}
