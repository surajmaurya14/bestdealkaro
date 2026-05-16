'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const NAV_GROUPS = [
  {
    label: 'Content',
    items: [
      { href: '/admin', label: '📊 Dashboard', exact: true },
      { href: '/admin/products', label: '📦 Products' },
      { href: '/admin/categories', label: '🗂️ Categories' },
      { href: '/admin/coupons', label: '🏷️ Coupons' },
      { href: '/admin/blog', label: '📖 Blog Posts' },
      { href: '/admin/seo-pages', label: '🏆 SEO Pages' },
    ],
  },
  {
    label: 'Data & Users',
    items: [
      { href: '/admin/import', label: '📥 Bulk Import' },
      { href: '/admin/subscribers', label: '📬 Subscribers' },
      { href: '/admin/price-alerts', label: '🔔 Price Alerts' },
      { href: '/admin/reviews', label: '⭐ Reviews' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { href: '/admin/convert', label: '🔗 URL Converter' },
      { href: '/admin/analytics', label: '📈 Analytics' },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Canonical store is `ck_auth`; legacy `token`/`role` keys are mirrored.
    // Check both so the guard works whether the user logged in via the
    // admin form or the regular user form.
    let token = localStorage.getItem('token');
    let role = localStorage.getItem('role');
    if (!token || !role) {
      try {
        const raw = localStorage.getItem('ck_auth');
        if (raw) {
          const parsed = JSON.parse(raw);
          token = token || parsed?.token || null;
          role = role || parsed?.user?.role || null;
        }
      } catch {}
    }
    if (!token || role !== 'admin') {
      if (pathname !== '/admin/login') router.push('/admin/login');
    }
    setChecking(false);
  }, [pathname, router]);

  // Close sidebar on route change (mobile)
  useEffect(() => { setSidebarOpen(false); }, [pathname]);

  if (checking) return null;
  if (pathname === '/admin/login') return <div>{children}</div>;

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('ck_auth');
    router.push('/admin/login');
  };

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href) && (href !== '/admin' || pathname === '/admin');

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-slate-800">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      {/* Sidebar */}
      <aside className={`w-60 bg-gray-900 text-white flex flex-col fixed h-full z-30 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {/* Brand */}
        <div className="p-5 border-b border-gray-800">
          <Link href="/" className="flex items-center gap-2 mb-0.5">
            <div className="w-7 h-7 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center text-white font-black text-xs">BD</div>
            <span className="font-black text-base text-white">BestDeal<span className="text-orange-400">Karo</span></span>
          </Link>
          <p className="text-gray-500 dark:text-slate-400 text-xs">Admin Panel</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {NAV_GROUPS.map(group => (
            <div key={group.label}>
              <p className="text-gray-600 text-xs font-bold uppercase tracking-widest px-3 mb-2">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map(item => (
                  <Link key={item.href} href={item.href}
                    className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive(item.href, item.exact)
                        ? 'bg-orange-500 text-white'
                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                    }`}>
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800 space-y-0.5">
          <Link href="/" target="_blank" className="block px-3 py-2 text-sm text-gray-500 dark:text-slate-400 hover:text-white rounded-xl hover:bg-gray-800 transition-colors">
            🌐 View Site
          </Link>
          <button onClick={logout} className="w-full text-left px-3 py-2 text-sm text-red-400 hover:text-red-300 rounded-xl hover:bg-gray-800 transition-colors">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      {/* Main content */}
      <div className="flex-1 md:ml-60 min-h-screen flex flex-col">
        {/* Mobile header bar */}
        <div className="md:hidden bg-gray-900 text-white flex items-center justify-between px-4 py-3 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-red-500 rounded flex items-center justify-center text-white font-black text-xs">BD</div>
            <span className="font-black text-sm text-white">BestDeal<span className="text-orange-400">Karo</span> Admin</span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-white p-1"
            aria-label="Toggle sidebar"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {sidebarOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
