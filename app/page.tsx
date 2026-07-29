import Link from 'next/link';
import { ArrowRight, CalendarDays, Heart, Mic, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getScheduleWithLinks, getShowsOnAir } from '@/lib/content';
import { station } from '@/lib/config';
import { displayTime, stationToday } from '@/lib/time';

export const revalidate = 3600;

const CALLS_TO_ACTION = [
  { href: '/volunteer', label: 'Volunteer', description: 'Get on air, or behind it.', icon: Mic },
  { href: '/submit-your-music', label: 'Submit your music', description: 'We play local first.', icon: Radio },
  { href: '/events', label: 'Events', description: "What's on around town.", icon: CalendarDays },
  { href: '/donate', label: 'Support us', description: 'Keep community radio going.', icon: Heart },
];

export default async function HomePage() {
  const [schedule, shows] = await Promise.all([getScheduleWithLinks(), getShowsOnAir()]);

  const today = stationToday();
  const todaysBlocks = (schedule.byDay[today] ?? []).filter((b) => !b.filler).slice(0, 6);
  const featured = shows.filter((s) => s.description).slice(0, 6);

  return (
    <>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <p className="font-mono text-sm tracking-widest text-primary uppercase">
            {station.frequency} FM · St. John&apos;s
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-bold tracking-tight text-balance md:text-7xl">
            {station.tagline}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Campus and community radio, broadcasting from Memorial University of Newfoundland
            since 1975. Volunteer-run, listener-supported, and playing what nobody else will.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/schedule">
                See what&apos;s on <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/shows">Browse shows</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight">On air {today}</h2>
              <Link
                href={`/schedule?day=${today}`}
                className="text-sm text-primary hover:underline underline-offset-4"
              >
                Full day
              </Link>
            </div>
            {todaysBlocks.length > 0 ? (
              <ol className="mt-5 divide-y divide-border">
                {todaysBlocks.map((block, i) => (
                  <li key={`${block.start}-${i}`} className="flex gap-4 py-3">
                    <span className="w-20 shrink-0 font-mono text-sm tabular-nums text-muted-foreground">
                      {displayTime(block.start)}
                    </span>
                    {block.slug ? (
                      <Link
                        href={`/shows/${block.slug}`}
                        className="font-medium hover:text-primary hover:underline underline-offset-4"
                      >
                        {block.programme}
                      </Link>
                    ) : (
                      <span className="font-medium">{block.programme}</span>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 text-muted-foreground">
                Automated programming today — check the{' '}
                <Link href="/schedule" className="text-primary underline underline-offset-4">
                  full schedule
                </Link>
                .
              </p>
            )}
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight">Featured shows</h2>
              <Link href="/shows" className="text-sm text-primary hover:underline underline-offset-4">
                All {shows.length}
              </Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {featured.map((show) => (
                <Link key={show.slug} href={`/shows/${show.slug}`} className="group">
                  <Card className="h-full transition-colors group-hover:border-primary">
                    <CardContent className="flex flex-col gap-1.5">
                      <h3 className="font-semibold group-hover:text-primary">{show.name}</h3>
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {show.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4">
          {CALLS_TO_ACTION.map(({ href, label, description, icon: Icon }) => (
            <Link key={href} href={href} className="group">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardContent className="flex flex-col gap-2">
                  <Icon className="size-5 text-primary" aria-hidden />
                  <h2 className="font-semibold group-hover:text-primary">{label}</h2>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
