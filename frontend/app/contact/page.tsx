'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    // In production: POST to /api/contact or a form service like Formspree
    await new Promise(r => setTimeout(r, 1000));
    setStatus('sent');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-slate-100 mb-3">📞 Contact Us</h1>
        <p className="text-xl text-gray-500 dark:text-slate-500">Have a question, found a broken coupon, or want to partner with us?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Contact info */}
        <div className="md:col-span-2 space-y-6">
          {[
            { icon: '📧', title: 'Email Us', value: 'hello@bestdealkaro.com', desc: 'For general queries & partnerships' },
            { icon: '🐛', title: 'Report a Deal', value: 'deals@bestdealkaro.com', desc: 'Broken coupon? Expired deal?' },
            { icon: '🤝', title: 'Advertise', value: 'advertise@bestdealkaro.com', desc: 'List your store or promote a deal' },
          ].map(c => (
            <div key={c.title} className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{c.icon}</span>
                <div>
                  <p className="font-bold text-gray-900 dark:text-slate-100">{c.title}</p>
                  <a href={`mailto:${c.value}`} className="text-orange-600 text-sm hover:underline">{c.value}</a>
                  <p className="text-gray-400 dark:text-slate-600 text-xs mt-0.5">{c.desc}</p>
                </div>
              </div>
            </div>
          ))}

          <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100">
            <h3 className="font-bold text-gray-900 dark:text-slate-100 mb-2">⚡ Quick Links</h3>
            <ul className="space-y-2">
              {[
                { l: 'View all coupons', h: '/coupons' },
                { l: 'Today\'s deals', h: '/deals' },
                { l: 'Buying guides', h: '/best' },
                { l: 'About BestDealKaro', h: '/about' },
              ].map(i => (
                <li key={i.h}><Link href={i.h} className="text-orange-600 hover:underline text-sm">{i.l} →</Link></li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact form */}
        <div className="md:col-span-3">
          {status === 'sent' ? (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-10 text-center">
              <p className="text-5xl mb-4">✅</p>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-2">Message Sent!</h2>
              <p className="text-gray-500 dark:text-slate-500">Thanks for reaching out. We'll get back to you within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-2xl border p-7 shadow-sm space-y-5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Send us a Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Your Name *</label>
                  <input type="text" required value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    placeholder="Rahul Sharma"
                    className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Email Address *</label>
                  <input type="email" required value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    placeholder="rahul@example.com"
                    className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Subject *</label>
                <select value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required
                  className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white dark:bg-slate-800">
                  <option value="">Select a subject</option>
                  <option value="broken-coupon">Broken or Expired Coupon</option>
                  <option value="wrong-price">Wrong Price Listed</option>
                  <option value="partnership">Store Partnership</option>
                  <option value="advertise">Advertising Inquiry</option>
                  <option value="feedback">General Feedback</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">Message *</label>
                <textarea required rows={5} value={form.message}
                  onChange={e => setForm({...form, message: e.target.value})}
                  placeholder="Describe your query in detail..."
                  className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent resize-none" />
              </div>
              <button type="submit" disabled={status === 'sending'}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-50 text-base">
                {status === 'sending' ? 'Sending...' : 'Send Message →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
