import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | BestDealKaro',
  description: 'BestDealKaro privacy policy — how we collect, use and protect your data.',
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Privacy Policy</h1>
      <p className="text-gray-500 text-sm mb-8">Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

      <div className="prose prose-gray max-w-none space-y-8 text-gray-700">
        <section>
          <h2 className="text-xl font-bold text-gray-900">1. Information We Collect</h2>
          <p>BestDealKaro collects minimal information to provide our services. We may collect: your email address if you subscribe to deal alerts, anonymous usage data (pages viewed, clicks) to improve the service, and basic technical data (IP address, browser type) for security and analytics.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">2. How We Use Your Information</h2>
          <p>We use collected information to send deal alerts and newsletters (if you subscribed), improve our platform and recommendations, detect and prevent fraud and abuse, and comply with legal obligations. We do not sell your personal data to third parties.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">3. Affiliate Links & Tracking</h2>
          <p>BestDealKaro contains affiliate links. When you click these links, we and the affiliate platforms (Amazon, Flipkart, etc.) may use cookies to track purchases for commission purposes. This tracking is handled by the respective platforms' systems, not by BestDealKaro.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">4. Cookies</h2>
          <p>We use essential cookies to keep our site functioning. We do not use tracking cookies for advertising purposes. Third-party affiliate links may place cookies from those platforms.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">5. Data Security</h2>
          <p>We use industry-standard security measures (HTTPS, encrypted storage) to protect your data. However, no method of transmission over the internet is 100% secure.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">6. Unsubscribe</h2>
          <p>You can unsubscribe from deal alerts at any time by clicking the unsubscribe link in any email we send, or by contacting us at privacy@bestdealkaro.com.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900">7. Contact</h2>
          <p>For privacy-related questions, email us at <a href="mailto:privacy@bestdealkaro.com" className="text-orange-600 hover:underline">privacy@bestdealkaro.com</a>.</p>
        </section>
      </div>
    </div>
  );
}
