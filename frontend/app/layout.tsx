import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import BackToTop from '@/components/ui/BackToTop';
import CookieConsent from '@/components/ui/CookieConsent';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ToastProvider } from '@/components/ToastProvider';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://bestdealkaro.com';
const SITE_NAME = 'BestDealKaro';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f97316' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: 'BestDealKaro — Coupons, Cashback & Best Prices in India',
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "India's smartest deals platform. Get exclusive coupons, compare prices across Amazon, Flipkart, Meesho & Myntra, and earn cashback on every purchase.",
  keywords: [
    'coupons india', 'promo codes', 'cashback offers', 'price comparison india',
    'amazon deals', 'flipkart coupons', 'meesho offers', 'myntra promo code',
    'best deals india', 'discount codes', 'online shopping deals',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'BestDealKaro — Coupons, Cashback & Best Prices in India',
    description: "India's smartest deals platform. Coupons, price comparison & buying guides.",
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: 'BestDealKaro' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BestDealKaro — Coupons & Best Deals India',
    description: 'Find coupons, compare prices and get the best deals in India.',
  },
  robots: { index: true, follow: true },
};

// Prevent theme flash before React hydrates
const themeScript = `
(function(){
  try{
    var t=localStorage.getItem('bdk-theme');
    var d=window.matchMedia('(prefers-color-scheme: dark)').matches;
    if(t==='dark'||(t===null&&d)){document.documentElement.classList.add('dark');}
  }catch(e){}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="BestDealKaro" />
      </head>
      <body className={inter.className}>
        <ThemeProvider>
          <ToastProvider>
            <Navbar />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <BackToTop />
            <CookieConsent />
            <script dangerouslySetInnerHTML={{ __html: `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js').catch(function(){});
  });
}
            ` }} />
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
