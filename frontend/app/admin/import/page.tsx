'use client';

import { useState, useRef } from 'react';
import api from '@/lib/api';

const SAMPLE_CSV = `name,slug,category,brand,model,description,shortDesc,rating,reviewCount,images,tags,amazon_url,amazon_price,amazon_mrp,flipkart_url,flipkart_price,flipkart_mrp,meesho_url,meesho_price,meesho_mrp,myntra_url,myntra_price,myntra_mrp,metaTitle,metaDesc
Samsung Galaxy S24 Ultra,samsung-galaxy-s24-ultra,mobiles,Samsung,S24 Ultra,"Top-of-the-line Samsung flagship with S Pen",Galaxy S24 Ultra with S Pen & AI features,4.7,2340,https://example.com/img.jpg,samsung;flagship;android,https://amzn.to/xxx,89999,124999,https://fkrt.it/xxx,87999,124999,,,,,,,Best Samsung Galaxy S24 Ultra Price India,Compare Samsung Galaxy S24 Ultra prices across Amazon & Flipkart`;

type ImportResult = {
  success: number;
  failed: number;
  errors: string[];
};

export default function AdminImportPage() {
  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map(h => h.trim());
    return lines.slice(1).map(line => {
      const values: string[] = [];
      let cur = '', inQ = false;
      for (const ch of line) {
        if (ch === '"') inQ = !inQ;
        else if (ch === ',' && !inQ) { values.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      values.push(cur.trim());
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => { obj[h] = values[i] || ''; });
      return obj;
    });
  };

  const csvToProducts = (rows: any[]) => rows.map(row => {
    const affiliates = [];
    if (row.amazon_url && row.amazon_price) {
      affiliates.push({
        platform: 'amazon', originalUrl: row.amazon_url, affiliateUrl: row.amazon_url,
        price: parseFloat(row.amazon_price) || 0, mrp: parseFloat(row.amazon_mrp) || 0,
        discount: 0, availability: 'In Stock',
      });
    }
    if (row.flipkart_url && row.flipkart_price) {
      affiliates.push({
        platform: 'flipkart', originalUrl: row.flipkart_url, affiliateUrl: row.flipkart_url,
        price: parseFloat(row.flipkart_price) || 0, mrp: parseFloat(row.flipkart_mrp) || 0,
        discount: 0, availability: 'In Stock',
      });
    }
    if (row.meesho_url && row.meesho_price) {
      affiliates.push({
        platform: 'meesho', originalUrl: row.meesho_url, affiliateUrl: row.meesho_url,
        price: parseFloat(row.meesho_price) || 0, mrp: parseFloat(row.meesho_mrp) || 0,
        discount: 0, availability: 'In Stock',
      });
    }
    if (row.myntra_url && row.myntra_price) {
      affiliates.push({
        platform: 'myntra', originalUrl: row.myntra_url, affiliateUrl: row.myntra_url,
        price: parseFloat(row.myntra_price) || 0, mrp: parseFloat(row.myntra_mrp) || 0,
        discount: 0, availability: 'In Stock',
      });
    }

    const prices = affiliates.map(a => a.price).filter(p => p > 0);
    return {
      name: row.name,
      slug: row.slug || row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: row.category,
      brand: row.brand || '',
      model: row.model || '',
      description: row.description || '',
      shortDesc: row.shortDesc || '',
      rating: parseFloat(row.rating) || 0,
      reviewCount: parseInt(row.reviewCount) || 0,
      images: row.images ? row.images.split(';').map((s: string) => s.trim()).filter(Boolean) : [],
      tags: row.tags ? row.tags.split(';').map((s: string) => s.trim()).filter(Boolean) : [],
      specs: [],
      affiliates,
      lowestPrice: prices.length ? Math.min(...prices) : 0,
      highestPrice: prices.length ? Math.max(...prices) : 0,
      featured: false,
      active: true,
      metaTitle: row.metaTitle || '',
      metaDesc: row.metaDesc || '',
    };
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setCsvText(text);
      setPreview(parseCSV(text).slice(0, 5));
      setResult(null);
      setError('');
    };
    reader.readAsText(file);
  };

  const handlePaste = (text: string) => {
    setCsvText(text);
    setPreview(parseCSV(text).slice(0, 5));
    setResult(null);
    setError('');
  };

  const handleImport = async () => {
    if (!csvText) return;
    setImporting(true);
    setError('');
    setResult(null);
    try {
      const rows = parseCSV(csvText);
      const products = csvToProducts(rows);
      if (products.length === 0) { setError('No valid rows found in CSV.'); return; }
      const res = await api.adminBulkImport(products);
      const imported = typeof res.imported === 'number'
        ? res.imported
        : typeof res.created === 'number' ? res.created : 0;
      setResult({
        success: imported,
        failed: res.failed ?? Math.max(0, products.length - imported),
        errors: Array.isArray(res.errors) ? res.errors : [],
      });
    } catch (e: any) {
      setError(e.message || 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const rowCount = parseCSV(csvText).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">📥 Bulk Import Products</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Upload a CSV file to import multiple products at once.</p>
      </div>

      {/* Download sample */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4 mb-6 flex items-center justify-between">
        <div>
          <p className="font-semibold text-blue-800 dark:text-blue-300 text-sm">📎 Download Sample CSV Template</p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">Use this as a starting point for your data</p>
        </div>
        <button
          onClick={() => {
            const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = 'products-template.csv'; a.click();
            URL.revokeObjectURL(url);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors flex-shrink-0"
        >
          ⬇ Download Template
        </button>
      </div>

      {/* Upload area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Upload CSV File</label>
          <div
            className="border-2 border-dashed border-gray-200 dark:border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-orange-400 transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            <p className="text-4xl mb-3">📂</p>
            <p className="font-semibold text-gray-700 dark:text-slate-300">Click to upload CSV</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">or drag & drop</p>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Or Paste CSV Data</label>
          <textarea
            rows={8}
            className="w-full border border-gray-200 dark:border-slate-600 rounded-xl p-3 text-xs font-mono bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 resize-none focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="Paste CSV content here..."
            value={csvText}
            onChange={e => handlePaste(e.target.value)}
          />
        </div>
      </div>

      {/* Preview */}
      {preview.length > 0 && (
        <div className="mb-6">
          <h2 className="font-semibold text-gray-800 dark:text-slate-200 mb-3 text-sm">
            Preview ({rowCount} rows total · showing first {preview.length})
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-slate-700">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 dark:bg-slate-900">
                <tr>
                  {['Name', 'Category', 'Brand', 'Amazon Price', 'Flipkart Price'].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 font-semibold text-gray-600 dark:text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700 bg-white dark:bg-slate-800">
                {preview.map((row, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2.5 text-gray-800 dark:text-slate-200 max-w-xs truncate">{row.name || '—'}</td>
                    <td className="px-3 py-2.5 text-gray-500 dark:text-slate-400">{row.category || '—'}</td>
                    <td className="px-3 py-2.5 text-gray-500 dark:text-slate-400">{row.brand || '—'}</td>
                    <td className="px-3 py-2.5 text-green-600 font-semibold">{row.amazon_price ? `₹${parseInt(row.amazon_price).toLocaleString('en-IN')}` : '—'}</td>
                    <td className="px-3 py-2.5 text-blue-600 font-semibold">{row.flipkart_price ? `₹${parseInt(row.flipkart_price).toLocaleString('en-IN')}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`rounded-xl p-5 mb-6 ${result.failed === 0 ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'}`}>
          <p className="font-bold text-gray-800 dark:text-slate-200 mb-2">
            {result.failed === 0 ? '✅' : '⚠️'} Import Complete
          </p>
          <p className="text-sm text-gray-700 dark:text-slate-300">
            <span className="text-green-600 font-bold">{result.success} imported successfully</span>
            {result.failed > 0 && <span className="text-red-500 font-bold ml-3">{result.failed} failed</span>}
          </p>
          {result.errors.length > 0 && (
            <ul className="mt-3 space-y-1">
              {result.errors.map((e, i) => (
                <li key={i} className="text-xs text-red-600 dark:text-red-400">• {e}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
          <p className="text-red-700 dark:text-red-400 text-sm font-medium">❌ {error}</p>
        </div>
      )}

      {/* Import button */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleImport}
          disabled={!csvText || importing}
          className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 dark:disabled:bg-slate-600 text-white font-bold px-6 py-3 rounded-xl transition-colors disabled:cursor-not-allowed"
        >
          {importing ? '⏳ Importing...' : `📥 Import ${rowCount > 0 ? rowCount + ' Products' : 'Products'}`}
        </button>
        {csvText && (
          <button
            onClick={() => { setCsvText(''); setPreview([]); setResult(null); setError(''); if (fileRef.current) fileRef.current.value = ''; }}
            className="text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 text-sm font-medium"
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* Column reference */}
      <div className="mt-8 border-t border-gray-100 dark:border-slate-700 pt-6">
        <h2 className="font-bold text-gray-800 dark:text-slate-200 mb-4 text-sm">📋 CSV Column Reference</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { col: 'name', req: true, desc: 'Product name (required)' },
            { col: 'slug', req: false, desc: 'URL slug (auto-generated if empty)' },
            { col: 'category', req: true, desc: 'Category slug e.g. mobiles, laptops' },
            { col: 'brand', req: false, desc: 'Brand name e.g. Samsung' },
            { col: 'model', req: false, desc: 'Model number' },
            { col: 'description', req: false, desc: 'Full description' },
            { col: 'shortDesc', req: false, desc: 'Short description (1-2 lines)' },
            { col: 'rating', req: false, desc: 'Rating 0-5 (decimal ok)' },
            { col: 'reviewCount', req: false, desc: 'Number of reviews' },
            { col: 'images', req: false, desc: 'Image URLs separated by semicolons' },
            { col: 'tags', req: false, desc: 'Tags separated by semicolons' },
            { col: 'amazon_url / amazon_price / amazon_mrp', req: false, desc: 'Amazon affiliate link & prices' },
            { col: 'flipkart_url / flipkart_price / flipkart_mrp', req: false, desc: 'Flipkart link & prices' },
            { col: 'meesho_url / meesho_price / meesho_mrp', req: false, desc: 'Meesho link & prices' },
            { col: 'myntra_url / myntra_price / myntra_mrp', req: false, desc: 'Myntra link & prices' },
            { col: 'metaTitle / metaDesc', req: false, desc: 'SEO meta title & description' },
          ].map(c => (
            <div key={c.col} className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-3">
              <code className="text-xs font-mono text-orange-600 dark:text-orange-400 break-all">{c.col}</code>
              {c.req && <span className="ml-1.5 text-xs text-red-500 font-bold">*</span>}
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{c.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 dark:text-slate-500 mt-3">* Required fields. At least one affiliate URL+price recommended.</p>
      </div>
    </div>
  );
}
