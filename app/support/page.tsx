import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Support / Membership',
  description: 'Become a CHMR-FM member.',
};

/**
 * Brief §1: "Public tiers carry no voting rights, so nothing needs board
 * approval" and §5 (Member model): a free "unwaged" tier is part of the
 * design. Tier names, prices and benefits are not decided yet (workbook §4:
 * "Only the fee sentence from the volunteer page. Needs: Tier names, what
 * each gives, wording for the free unwaged tier" — station manager, "To do").
 * This states the structure that IS settled and flags what isn't, rather
 * than inventing tier names or prices.
 */
export default function SupportPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Become a member</h1>
      <p className="lead mt-4">
        Membership supports the station directly. Public membership carries no voting rights, so
        anyone can join — it&apos;s separate from being a volunteer or show host.
      </p>

      <div className="callout mt-8">
        <p className="text-[15px]">
          Tier names, prices and what each one includes are still being finalized by the station
          (<em>CHMR_content_workbook.xlsx</em>, tab 4 and tab 9 question 8) — this page will list
          them here once they&apos;re set. One thing is already decided: there will be a{' '}
          <strong>free tier for anyone who is unwaged</strong>, so cost is never the reason
          someone can&apos;t be a member.
        </p>
      </div>

      <div className="mt-10">
        <h2 className="headline">Want to give right now?</h2>
        <p className="mt-2 text-[15px] text-grey">
          You don&apos;t have to wait for the tier structure — a one-time or monthly donation
          works today.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/support/donate">Donate</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/support/sponsor">Sponsor a show</Link>
          </Button>
        </div>
      </div>

      <p className="mt-10 text-sm text-grey">
        Members who agree to be named appear on the{' '}
        <Link href="/support/supporters" className="text-maroon underline underline-offset-4">
          supporters wall
        </Link>{' '}
        — being listed is always opt-in.
      </p>
    </div>
  );
}
