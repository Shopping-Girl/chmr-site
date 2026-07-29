import type { Metadata } from 'next';
import Link from 'next/link';
import { Mic, Music, Radio, CalendarDays } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { externalLinks, station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Get Involved',
  description: 'Four ways to get involved at CHMR-FM: host a show, volunteer, submit music, or book a studio.',
};

const PATHS = [
  {
    href: '/get-involved/host-a-show',
    icon: Mic,
    title: 'Host a show',
    description: 'Read news breaks the same day you ask, or train up for your own weekly timeslot.',
  },
  {
    href: '/get-involved/volunteer',
    icon: Radio,
    title: 'Volunteer',
    description: 'Production, the music library, outreach, events, reviews — on air is not the only way in.',
  },
  {
    href: '/get-involved/submit-music',
    icon: Music,
    title: 'Submit your music',
    description: "We play local first. Send it in and it goes into rotation consideration.",
  },
  {
    href: '/get-involved/book-a-studio',
    icon: CalendarDays,
    title: 'Book a studio',
    description: "Reserve the production room to record, practice or produce.",
  },
];

export default function GetInvolvedPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <h1 className="page-title">Get Involved</h1>
      <p className="lead mt-4">
        CHMR-FM is looking for volunteers — no previous radio experience required. We&apos;ll show
        you what you need to know. Pick the path that fits.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {PATHS.map(({ href, icon: Icon, title, description }) => (
          <Link key={href} href={href} className="group">
            <Card className="h-full transition-colors group-hover:border-maroon">
              <CardContent className="flex flex-col gap-2">
                <Icon className="size-5 text-maroon" aria-hidden />
                <h2 className="card-title group-hover:text-maroon">{title}</h2>
                <p className="text-sm text-grey">{description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="callout mt-10">
        <h2 className="card-title">CHMR is open format</h2>
        <p className="mt-2 text-[15px]">
          Just about anything goes. Our mandate is to promote new and lesser-known artists and to
          provide programming that&apos;s unique compared to St. John&apos;s commercial stations —
          so we&apos;re not accepting new programs built around Top 40 hits (Billboard&apos;s Hot
          100 or Canadian Hot 100). We&apos;re most interested in Spoken Word, Jazz, Blues,
          Classical, World, and independent rock that&apos;s a little off the beaten path.
        </p>
      </div>

      <div className="callout mt-6">
        <h2 className="card-title">What it costs</h2>
        <p className="mt-2 text-[15px]">
          MUN undergraduates already pay a media levy with tuition, so involvement is free.
          Everyone else — grad students, students outside MUNSU fees, and non-students — pays a
          one-time <strong>$20 training fee</strong>, then a <strong>$20 annual membership</strong>{' '}
          once they&apos;re on the air. (These fees are stated on the station&apos;s current
          volunteer page — see <Link href="/support" className="text-maroon underline underline-offset-4">Support</Link> for
          the separate public membership tiers, still being finalized.)
        </p>
      </div>

      <p className="mt-8 text-sm text-grey">
        Drop by in person: {station.studioAddress.street}, {station.studioAddress.institution},
        weekdays 9:30–4:30. Or book time via{' '}
        <a href={externalLinks.booking} target="_blank" rel="noreferrer" className="text-maroon underline underline-offset-4">
          Roomzilla
        </a>{' '}
        once you&apos;re trained — see{' '}
        <Link href="/get-involved/book-a-studio" className="text-maroon underline underline-offset-4">
          Book a studio
        </Link>
        .
      </p>
    </div>
  );
}
