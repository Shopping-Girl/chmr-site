import type { Metadata } from 'next';
import { externalLinks } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Book a studio',
  description: 'Reserve CHMR production room time through Roomzilla.',
};

/**
 * Roomzilla stays — embed it, don't replace it (brief §1). New volunteers
 * don't know the word "Roomzilla", so this page exists mainly to say what it
 * is before dropping them into the embed (brief §4 page inventory).
 */
export default function BookAStudioPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">Book a studio</h1>
      <p className="lead mt-4">
        Once you&apos;re trained, you can reserve time in the production room to record, practice
        or produce. Booking runs through Roomzilla, a scheduling tool the station already uses —
        pick an open slot below and it holds the room for you.
      </p>

      <div className="mt-8 overflow-hidden rounded-[4px] border border-line">
        <iframe
          src={externalLinks.booking}
          title="CHMR studio booking (Roomzilla)"
          loading="lazy"
          className="h-[720px] w-full"
        />
      </div>

      <p className="mt-6 caption">
        Trouble loading the calendar?{' '}
        <a href={externalLinks.booking} target="_blank" rel="noreferrer" className="text-maroon underline underline-offset-4">
          Open Roomzilla in a new tab
        </a>
        .
      </p>
    </div>
  );
}
