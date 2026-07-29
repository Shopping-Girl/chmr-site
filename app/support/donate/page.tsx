import type { Metadata } from 'next';
import { DonateForm } from '@/components/donate-form';
import { donationLink, station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Donate',
  description: 'Support CHMR-FM with a one-time or monthly donation.',
};

/**
 * The single highest-value fix in the brief (§0): the old donate page said
 * only "Please contact the station directly to make a donation." No payment
 * processor is chosen yet (open question §17.3), so `donationLink` in
 * lib/config.ts stays null and this degrades to a pre-filled email to the
 * station manager instead — a real amount and frequency captured up front,
 * rather than one sentence and a dead end. Setting `donationLink` to a real
 * checkout URL switches on a direct payment button with no other change,
 * same pattern as `streamUrl`.
 */
export default function DonatePage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 md:py-16">
      <h1 className="page-title">Donate</h1>
      <p className="lead mt-4">
        Every gift keeps CHMR on the air — a volunteer-run station that doesn&apos;t rely on
        commercial ad revenue to operate.
      </p>

      <DonateForm donationLink={donationLink} managerEmail={station.roles.stationManager.email} />

      <p className="mt-10 text-sm text-grey">
        Prefer to give another way? Businesses can{' '}
        <a href="/support/sponsor" className="text-maroon underline underline-offset-4">
          sponsor a show
        </a>{' '}
        instead.
      </p>
    </div>
  );
}
