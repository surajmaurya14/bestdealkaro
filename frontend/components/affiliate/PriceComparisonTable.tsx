import { AffiliateLink, PLATFORM_CONFIG } from '@/types';
import AffiliateButton from './AffiliateButton';

interface Props {
  affiliates: AffiliateLink[];
  productId?: string;
  seoPageId?: string;
}

export default function PriceComparisonTable({ affiliates, productId, seoPageId }: Props) {
  if (!affiliates || affiliates.length === 0) {
    return <div className="text-center py-8 text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-700 rounded-xl"><p>No price data available</p></div>;
  }

  const available = affiliates.filter(a => a.price > 0);
  const lowestPrice = available.length > 0 ? Math.min(...available.map(a => a.price)) : 0;

  return (
    <div>
      <h3 className="font-bold text-base text-gray-900 dark:text-slate-100 mb-3">💰 Compare Prices</h3>
      <div className="space-y-3">
        {[...affiliates]
          .sort((a, b) => {
            if (a.price === 0) return 1;
            if (b.price === 0) return -1;
            return a.price - b.price;
          })
          .map(affiliate => (
            <AffiliateButton
              key={affiliate.platform}
              affiliate={affiliate}
              isLowest={affiliate.price === lowestPrice && lowestPrice > 0}
              size="md"
              productId={productId}
              seoPageId={seoPageId}
            />
          ))}
      </div>

      {lowestPrice > 0 && (
        <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800">
          <p className="text-xs text-green-800 dark:text-green-300">
            💡 Best price on{' '}
            <strong className="capitalize">{affiliates.find(a => a.price === lowestPrice)?.platform}</strong>
            {' '}at <strong>₹{lowestPrice.toLocaleString('en-IN')}</strong>
          </p>
        </div>
      )}

      <p className="text-xs text-gray-400 dark:text-slate-500 mt-3 text-center">
        * Prices may vary. Click to verify current price.
      </p>
    </div>
  );
}
