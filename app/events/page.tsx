import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UnderConstruction } from '@/components/under-construction';
import { eventsPageLive, externalLinks } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Events',
  description: 'Upcoming events in the CHMR community calendar.',
};

/**
 * Brief §4/§7 phase 3: a real Event listing (index template), distinct from
 * /get-involved/events (the submission form). There is no Event content
 * record wired up yet — this embeds the existing Tockify calendar the
 * station already uses rather than faking a listing with no real events in
 * it.
 */
export default function EventsPage() {
  // Switched off — see eventsPageLive in lib/config.ts. The Tockify embed
  // below is intact and returns as soon as the flag flips.
  if (!eventsPageLive) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <h1 className="page-title">Events</h1>
        <p className="lead mt-4">
          What&apos;s happening in and around the CHMR community.
        </p>
        <div className="mt-8">
          <UnderConstruction>
            <p>
              The events calendar isn&apos;t ready yet. If you have something coming up that
              CHMR listeners should know about, send it to us and we&apos;ll get it on air.
            </p>
          </UnderConstruction>
        </div>
        <p className="mt-8 text-sm text-grey">
          Event submissions and on-air announcements go through{' '}
          <Link href="/get-involved/events" className="text-maroon underline underline-offset-4">
            Submit an event
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <h1 className="page-title">Events</h1>
      <p className="lead mt-4">
        What&apos;s happening in and around the CHMR community — submitted by listeners and
        volunteers.
      </p>

      <div className="mt-8 overflow-hidden rounded-[4px] border border-line">
        <iframe
          src={externalLinks.eventsCalendar}
          title="CHMR community events calendar (Tockify)"
          loading="lazy"
          className="h-[720px] w-full"
        />
      </div>

      <div className="callout mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px]">Have something to add?</p>
        <Button asChild size="sm" className="shrink-0">
          <Link href="/get-involved/events">Submit an event</Link>
        </Button>
      </div>
    </div>
  );
}
