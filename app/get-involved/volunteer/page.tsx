import type { Metadata } from 'next';
import Link from 'next/link';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Volunteer',
  description: 'Seven ways to volunteer at CHMR-FM beyond hosting your own show.',
};

const WAYS = [
  { title: 'Content production', body: 'Produce ads, recorded segments, and conduct interviews or news reading.' },
  { title: 'On-air programming', body: 'Become a show host and curate your own broadcast.' },
  { title: 'Music library support', body: 'Work alongside the Music Director to keep the collection organized.' },
  { title: 'Outreach & promotion', body: 'Join the Street Team to help market the station and its programs.' },
  { title: 'Event support', body: 'Help manage station events, or assist with the Annual Sustainer Drive.' },
  { title: 'Music critiques', body: 'Get early access to new music and write reviews.' },
  { title: 'Start a podcast', body: 'Bring your own audio concept to life.' },
];

export default function VolunteerPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Volunteer</h1>
      <p className="lead mt-4">
        CHMR is deeply rooted in the community, and does a lot more than broadcast. No previous
        experience required — we&apos;ll show you what you need to know.
      </p>

      <ul className="mt-8 divide-y divide-line">
        {WAYS.map((way) => (
          <li key={way.title} className="py-4">
            <h2 className="card-title">{way.title}</h2>
            <p className="mt-1 text-[15px] text-grey">{way.body}</p>
          </li>
        ))}
      </ul>

      <div className="callout mt-8">
        <p className="text-[15px]">
          Want your own weekly show instead? See{' '}
          <Link href="/get-involved/host-a-show" className="text-maroon underline underline-offset-4 font-bold">
            Host a show
          </Link>
          .
        </p>
      </div>

      <p className="mt-8 text-sm text-grey">
        Drop by in person: {station.studioAddress.street}, {station.studioAddress.institution},
        Room UC-2009, weekdays 9:30–4:30 — just ring the bell and we&apos;ll give you the tour.
        Or get in touch through{' '}
        <Link href="/contact" className="text-maroon underline underline-offset-4">
          Contact
        </Link>
        .
      </p>
    </div>
  );
}
