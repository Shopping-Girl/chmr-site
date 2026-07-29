import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { station } from '@/lib/config';

const { newsDirector, programDirector } = station.roles;

export const metadata: Metadata = {
  title: 'Host a show',
  description: 'Two routes onto CHMR-FM: read news the same day, or train up for your own weekly show.',
};

export default function HostAShowPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Host a show</h1>
      <p className="lead mt-4">
        Here&apos;s the path to securing your own show and becoming a voice on CHMR. Roughly half
        the broadcast week is currently open — see the{' '}
        <Link href="/schedule" className="text-maroon underline underline-offset-4">
          full schedule
        </Link>{' '}
        for real, unclaimed timeslots.
      </p>

      <div className="callout mt-8">
        <span className="tag">Fastest route</span>
        <h2 className="card-title mt-2">News reader / reporter</h2>
        <p className="mt-2 text-[15px]">
          Email News Director <strong>{newsDirector.name}</strong> at{' '}
          <a href={`mailto:${newsDirector.email}`} className="text-maroon underline underline-offset-4">
            {newsDirector.email}
          </a>{' '}
          to schedule a quick meeting. Fill out the application, attend a brief training session
          (Room UC-2009), and start reading news breaks — often the same day.
        </p>
      </div>

      <div className="callout mt-6">
        <span className="tag">Full weekly show</span>
        <h2 className="card-title mt-2">Program host</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-[15px]">
          <li>
            Sign up for the required 3-hour{' '}
            <Link href="/get-involved/training" className="text-maroon underline underline-offset-4">
              training session
            </Link>{' '}
            to learn station policies and technical skills.
          </li>
          <li>Book time in the Production Control Room to practice.</li>
          <li>Record a demo and draft your program proposal.</li>
          <li>Submit both to the Programming Director to secure your weekly timeslot.</li>
        </ol>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <a href={`mailto:${programDirector.email}?subject=Show%20proposal`}>Send a proposal</a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/get-involved/training">See training dates</Link>
        </Button>
      </div>

      <p className="mt-10 text-sm text-grey">
        Questions first? Call the office at{' '}
        <a href={`tel:${station.officeLine.replace(/\D/g, '')}`} className="text-maroon underline underline-offset-4">
          {station.officeLine}
        </a>
        , or see{' '}
        <Link href="/get-involved" className="text-maroon underline underline-offset-4">
          the open-format policy
        </Link>{' '}
        before you propose a show.
      </p>
    </div>
  );
}
