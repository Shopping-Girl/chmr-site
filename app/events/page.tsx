import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { externalLinks } from '@/lib/config';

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
