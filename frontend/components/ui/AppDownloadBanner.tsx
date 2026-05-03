import Link from 'next/link';

export default function AppDownloadBanner() {
  return (
    <section className="bg-gradient-to-r from-gray-900 to-gray-800 py-10 overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-400 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-500 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative">
        <div className="flex flex-col lg:flex-row items-center gap-8 justify-between">
          {/* Text */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-orange-500/20 rounded-full px-4 py-1.5 text-orange-400 text-xs font-bold uppercase tracking-wider mb-4">
              📱 Mobile App — Coming Soon
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
              Get Deals On the Go
            </h2>
            <p className="text-gray-400 text-base max-w-md">
              Instant deal alerts, price drop notifications, and one-tap coupon copy. Never miss a sale again.
            </p>
            <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
              {/* App Store Buttons */}
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-5 py-3 cursor-not-allowed opacity-80">
                <span className="text-2xl">🍎</span>
                <div>
                  <p className="text-white/60 text-xs">Download on</p>
                  <p className="text-white font-bold text-sm">App Store</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-5 py-3 cursor-not-allowed opacity-80">
                <span className="text-2xl">🤖</span>
                <div>
                  <p className="text-white/60 text-xs">Get it on</p>
                  <p className="text-white font-bold text-sm">Google Play</p>
                </div>
              </div>
            </div>
            <p className="text-gray-500 text-xs mt-3">Notify me when the app launches →</p>
          </div>

          {/* Feature pills */}
          <div className="grid grid-cols-2 gap-3 max-w-xs w-full">
            {[
              { icon: '🔔', text: 'Price Drop Alerts' },
              { icon: '🏷️', text: 'Instant Coupon Copy' },
              { icon: '⚖️', text: 'Price Comparison' },
              { icon: '❤️', text: 'Wishlist Sync' },
              { icon: '🔍', text: 'Voice Search' },
              { icon: '📊', text: 'Price History' },
            ].map(f => (
              <div key={f.text} className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 flex items-center gap-2">
                <span className="text-lg">{f.icon}</span>
                <span className="text-white/80 text-xs font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
