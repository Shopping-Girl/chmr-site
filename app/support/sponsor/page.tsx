import type { Metadata } from 'next';
import { SupportComingSoon } from '@/components/support-coming-soon';
import { supportSectionLive } from '@/lib/config';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Sponsor',
  description: 'Advertise or sponsor a show on CHMR-FM.',
};

/**
 * Existing pitch copy from content/pages/advertising.md, restructured per
 * brief §4/§7 ("rate card, tiers, 40% volunteer commission — from the 2020
 * rate sheet"). The published rate sheet is from September 2020 (workbook
 * tab 9, question 7: "I do not want to invent numbers") — linked as the
 * starting point, not replaced with invented current prices.
 */
export default function SponsorPage() {
  // Section switched off — see supportSectionLive in lib/config.ts.
  if (!supportSectionLive) {
    return <SupportComingSoon title={"Sponsor a show"} blurb={"Reach a St. John's audience by sponsoring a programme on CHMR."} />;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Sponsor CHMR</h1>
      <p className="lead mt-4">
        CHMR supplements its grant from the Memorial University Student&apos;s Union media levy by
        selling advertising. Broadcasting to the greater St. John&apos;s area, we offer advertisers
        a unique opportunity, at reasonable rates, to reach a diverse audience.
      </p>

      <div className="callout mt-8">
        <p className="text-[15px]">
          Current prices haven&apos;t been confirmed since the last published rate sheet (
          <a
            href="/uploads/4/0/4/1/40417335/advertising_rate_sheet_sept_2020.pdf"
            className="text-maroon underline underline-offset-4"
          >
            September 2020
          </a>
          ) — treat those numbers as a starting point, not current pricing. Contact the Station
          Manager for an up-to-date quote.
        </p>
      </div>

      <div className="mt-10">
        <h2 className="headline">Volunteer commission</h2>
        <p className="mt-2 text-[15px] text-grey">
          Volunteers who bring in advertising for their own program can earn a commission on what
          they secure — ask the Station Manager for details when you enquire.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="headline">Get a quote</h2>
        <p className="mt-2 text-[15px]">
          Contact Station Manager <strong>{station.roles.stationManager.name}</strong> at{' '}
          <a href={`tel:${station.officeLine.replace(/\D/g, '')}`} className="text-maroon underline underline-offset-4">
            {station.officeLine}
          </a>{' '}
          or{' '}
          <a href={`mailto:${station.roles.stationManager.email}?subject=Sponsorship%20enquiry`} className="text-maroon underline underline-offset-4">
            {station.roles.stationManager.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
