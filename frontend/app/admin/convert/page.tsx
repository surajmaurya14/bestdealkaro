'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function URLConverterPage() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await api.adminConvertURL(url);
      setResult(data.data);
    } catch (err: any) {
      setError(err.message || 'Conversion failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = () => {
    if (!result) return;
    // Pre-fill product form with affiliate data
    const params = new URLSearchParams({
      affiliateUrl: result.affiliateUrl,
      originalUrl: result.originalUrl,
      platform: result.platform,
    });
    router.push(`/admin/products/new?${params.toString()}`);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">🔗 Affiliate URL Converter</h1>
      <p className="text-gray-500 mb-8">
        Paste any product URL from Amazon, Flipkart, Meesho, or Myntra to generate an affiliate link.
      </p>

      <div className="bg-white rounded-xl border p-6 mb-6">
        <form onSubmit={handleConvert} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Product URL</label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.amazon.in/product-name/dp/B0XXXXXXXX"
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? '⏳ Converting...' : '🔗 Convert to Affiliate Link'}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
          ❌ {error}
        </div>
      )}

      {result && (
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-green-500 text-xl">✅</span>
            <h2 className="font-bold text-gray-900">Conversion Successful!</h2>
          </div>

          <div className="space-y-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Platform Detected</p>
              <p className="font-semibold text-gray-900 capitalize">{result.platform}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Product ID</p>
              <p className="font-mono text-sm text-gray-800">{result.productId}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Original URL</p>
              <a href={result.originalUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline break-all">
                {result.originalUrl}
              </a>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-green-700 uppercase mb-1">✅ Affiliate URL</p>
              <div className="flex items-center gap-2">
                <a href={result.affiliateUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-green-700 hover:underline break-all flex-1">
                  {result.affiliateUrl}
                </a>
                <button
                  onClick={() => navigator.clipboard.writeText(result.affiliateUrl)}
                  className="flex-shrink-0 text-xs bg-green-200 text-green-800 px-3 py-1.5 rounded-lg hover:bg-green-300"
                >
                  Copy
                </button>
              </div>
            </div>
          </div>

          <button onClick={handleCreateProduct} className="btn-primary w-full">
            📦 Create Product Record
          </button>
        </div>
      )}

      <div className="bg-blue-50 rounded-xl p-5 mt-6">
        <h3 className="font-semibold text-blue-900 mb-3">Supported Platforms</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>🛍️ <strong>Amazon India</strong> — extracts ASIN from URL</li>
          <li>⭐ <strong>Flipkart</strong> — extracts product ID from path/params</li>
          <li>🎀 <strong>Meesho</strong> — extracts product ID from path</li>
          <li>👗 <strong>Myntra</strong> — extracts product ID from path</li>
        </ul>
        <p className="text-xs text-blue-600 mt-3">
          Make sure affiliate IDs are set in your backend .env file.
        </p>
      </div>
    </div>
  );
}
