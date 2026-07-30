import type { Metadata } from 'next';
import { SupportComingSoon } from '@/components/support-coming-soon';
import { supportSectionLive } from '@/lib/config';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'CHMR-FM merchandise — coming in a later phase.',
};

/**
 * Phase 5 (brief §15): print-on-demand merchandise, no upfront cost, per-sale
 * fee only. Not chosen yet (brief §12). Keeps the nav-linked URL live.
 */
export default function ShopPage() {
  // Section switched off — see supportSectionLive in lib/config.ts.
  if (!supportSectionLive) {
    return <SupportComingSoon title={"Shop"} blurb={"CHMR merchandise."} />;
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 md:py-16">
      <p className="section-label">Coming later</p>
      <h1 className="page-title mt-3">Shop</h1>
      <p className="lead mt-4">
        CHMR merchandise is planned for a later phase, once a print-on-demand provider is chosen.
      </p>
      <p className="mt-6 text-sm text-grey">
        Want to support the station today?{' '}
        <Link href="/support/donate" className="text-maroon underline underline-offset-4">
          Donate
        </Link>{' '}
        or{' '}
        <Link href="/support" className="text-maroon underline underline-offset-4">
          become a member
        </Link>
        .
      </p>
    </div>
  );
}
