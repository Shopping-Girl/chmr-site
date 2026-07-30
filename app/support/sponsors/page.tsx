import type { Metadata } from 'next';
import { SupportComingSoon } from '@/components/support-coming-soon';
import { supportSectionLive } from '@/lib/config';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Current Sponsors',
  description: 'Businesses currently sponsoring CHMR-FM programming.',
};

/**
 * No Sponsor records exist yet (brief §5 content model) — an honest empty
 * state rather than fabricated logos.
 */
export default function SponsorsPage() {
  // Section switched off — see supportSectionLive in lib/config.ts.
  if (!supportSectionLive) {
    return <SupportComingSoon title={"Our sponsors"} blurb={"The businesses and organisations that support CHMR."} />;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Current Sponsors</h1>
      <p className="lead mt-4">Businesses supporting CHMR programming.</p>

      <div className="callout mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px]">No sponsors are listed here yet — be the first.</p>
        <Button asChild size="sm" className="shrink-0">
          <Link href="/support/sponsor">Sponsor a show</Link>
        </Button>
      </div>
    </div>
  );
}
