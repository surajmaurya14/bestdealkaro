import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use | BestDealKaro',
  description: 'BestDealKaro terms of use — conditions for using our deals and coupons platform.',
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Terms of Use</h1>
      <p className="text-gray-500 text-sm mb-8">Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <div className="prose prose-gray max-w-none space-y-8 text-gray-700">
        <section>
          <h2 className="text-xl font-bold text-gray-900">1. Use of the Platform</h2>
          <p>BestDealKaro provides deal discovery and price comparison services. By using this site, you agree to use it for lawful purposes only and not to misuse coupons or deals in ways that violate the terms of the respective e-commerce platforms.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">2. Affiliate Disclosure</h2>
          <p>BestDealKaro participates in affiliate marketing programmes. Links to Amazon, Flipkart, Meesho, Myntra and other platforms may be affiliate links. We earn a commission when purchases are made through these links at no extra cost to you.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">3. Price Accuracy</h2>
          <p>We strive to display accurate prices, but prices change frequently on e-commerce platforms. BestDealKaro cannot guarantee that prices shown are current at the time of your visit. Always verify the final price on the retailer's website before purchase.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">4. Coupon Validity</h2>
          <p>While we verify coupons before listing, codes may expire or be deactivated by the retailer at any time. BestDealKaro is not responsible if a listed coupon does not work. Please report broken codes to us at deals@bestdealkaro.com.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">5. No Warranty</h2>
          <p>BestDealKaro is provided "as is" without warranties of any kind. We are not responsible for any losses arising from relying on information on this site.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">6. Changes to Terms</h2>
          <p>We may update these terms at any time. Continued use of the platform after changes constitutes acceptance of the revised terms.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">7. Contact</h2>
          <p>Questions? Email us at <a href="mailto:hello@bestdealkaro.com" className="text-orange-600 hover:underline">hello@bestdealkaro.com</a>.</p>
        </section>
      </div>
    </div>
  );
}
