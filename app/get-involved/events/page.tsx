import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UnderConstruction } from '@/components/under-construction';
import { externalLinks, station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Submit an event',
  description: 'Add your event to the CHMR community calendar, or request an on-air announcement.',
};

/**
 * This is the old /events.html content (submission explanations) — brief §4
 * assigns it to /get-involved/events specifically, distinct from the new
 * /events listing page, which is the public calendar view (brief §7, phase 3).
 */
export default function SubmitEventPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Get the word out</h1>
      <p className="lead mt-4">
        Two ways to share your community event or announcement with our audience — pick whichever
        fits.
      </p>

      <div className="mt-8">
        <UnderConstruction>
          <p>
            This page is being rebuilt, and event submissions may not be picked up straight away.
            If yours is time-sensitive, email{' '}
            <a
              href={`mailto:${station.roles.stationManager.email}`}
              className="font-bold text-maroon underline underline-offset-4"
            >
              {station.roles.stationManager.email}
            </a>{' '}
            directly.
          </p>
        </UnderConstruction>
      </div>

      <div className="callout mt-8">
        <h2 className="card-title">Add it to the community calendar</h2>
        <p className="mt-2 text-[15px]">
          A visual, interactive calendar on our{' '}
          <Link href="/events" className="text-maroon underline underline-offset-4">
            events page
          </Link>
          . Good for anything with a specific date, time and location. Submit below — after a
          quick review, it&apos;s visible to everyone who visits the site. Events submitted on the
          weekend won&apos;t be posted until the next business day.
        </p>
        <Button asChild className="mt-4">
          <a href={externalLinks.submitEvent} target="_blank" rel="noreferrer">
            Submit an event
          </a>
        </Button>
      </div>

      <div className="callout mt-6">
        <h2 className="card-title">Request an on-air announcement (PSA)</h2>
        <p className="mt-2 text-[15px]">
          A short message our hosts read live on the radio — good for general announcements,
          volunteer calls, or promoting a cause. Submit the exact wording you&apos;d like read,
          word for word; weekend submissions post the next business day.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <a href={`mailto:${station.roles.stationManager.email}?subject=On-air%20announcement%20request`}>
            Email your announcement text
          </a>
        </Button>
      </div>
    </div>
  );
}
