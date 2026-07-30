import type { Metadata } from 'next';
import { SupportComingSoon } from '@/components/support-coming-soon';
import { supportSectionLive } from '@/lib/config';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Supporters',
  description: 'Members who have chosen to be publicly thanked.',
};

/**
 * Member.display_on_wall defaults OFF (brief §5) — nobody appears without
 * agreeing, and no Member records exist yet regardless.
 */
export default function SupportersPage() {
  // Section switched off — see supportSectionLive in lib/config.ts.
  if (!supportSectionLive) {
    return <SupportComingSoon title={"Supporters"} blurb={"The people who fund CHMR, listed with their permission."} />;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Supporters</h1>
      <p className="lead mt-4">
        Members who&apos;ve chosen to be thanked publicly. Being listed here is always opt-in —
        nobody appears without agreeing.
      </p>

      <div className="callout mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px]">Nobody&apos;s on the wall yet — be the first name here.</p>
        <Button asChild size="sm" className="shrink-0">
          <Link href="/support">Become a member</Link>
        </Button>
      </div>
    </div>
  );
}
