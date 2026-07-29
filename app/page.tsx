import Link from 'next/link';
import { CalendarDays, Heart, Mic, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getScheduleWithLinks, getShowsOnAir, getPage } from '@/lib/content';
import { externalLinks, settings, station } from '@/lib/config';
import { displayTime, stationToday } from '@/lib/time';

export const revalidate = 3600;

const GET_INVOLVED_CARDS = [
  { href: '/get-involved/host-a-show', label: 'Host a show', description: 'Half the week is open — apply for a slot.', icon: Mic },
  { href: '/get-involved/submit-music', label: 'Submit your music', description: 'We play local first.', icon: Radio },
  { href: '/get-involved/events', label: 'Submit an event', description: 'Get the word out, on our calendar or on air.', icon: CalendarDays },
  { href: '/support/donate', label: 'Support us', description: 'Keep community radio going.', icon: Heart },
];

/**
 * The six-band `home` template from CHMR_website_brief.md §6: on air, latest
 * episodes, Open Door, portal + events, social, support. Led by programming,
 * not news — the news band exists in code but stays off until
 * `settings.newsBandEnabled` is switched on (brief §1: "no regular news
 * output yet").
 */
export default async function HomePage() {
  const [schedule, shows, openDoor] = await Promise.all([
    getScheduleWithLinks(),
    getShowsOnAir(),
    getPage('open-door'),
  ]);

  const today = stationToday();
  const todaysBlocks = (schedule.byDay[today] ?? []).filter((b) => !b.open).slice(0, 6);
  const featured = shows.filter((s) => s.description).slice(0, 4);

  return (
    <>
      {/* Band 1 — hero / on air */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="eyebrow text-maroon">{station.frequency} FM · St. John&apos;s</p>
          <h1 className="page-title mt-4 max-w-3xl">{station.tagline}</h1>
          <p className="lead mt-5">
            Campus and community radio, broadcasting from Memorial University of Newfoundland
            since 1961. Volunteer-run, listener-supported, and playing what nobody else will.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/schedule">See what&apos;s on</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/listen">How to listen</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* News band — off by default (settings.newsBandEnabled), brief §6 */}
      {settings.newsBandEnabled && (
        <section className="border-b border-line bg-cream-lt">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <p className="section-label">News</p>
            <p className="mt-3 text-grey">The newsroom&apos;s latest stories will appear here.</p>
          </div>
        </section>
      )}

      {/* Band 2 — on air today + featured shows (stand-in for "latest episodes"
          until the episode archive exists, brief phase 4) */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="section-label">On air {today}</p>
            {todaysBlocks.length > 0 ? (
              <ol className="mt-5 divide-y divide-line">
                {todaysBlocks.map((block, i) => (
                  <li key={`${block.start}-${i}`} className="flex gap-4 py-3">
                    <span className="w-20 shrink-0 font-mono text-sm tabular-nums text-grey">
                      {displayTime(block.start)}
                    </span>
                    {block.slug ? (
                      <Link href={`/shows/${block.slug}`} className="font-bold hover:text-maroon hover:underline underline-offset-4">
                        {block.programme}
                      </Link>
                    ) : (
                      <span className="font-bold">{block.programme}</span>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 text-grey">
                Check the <Link href="/schedule" className="text-maroon underline underline-offset-4">full schedule</Link>.
              </p>
            )}
            <Link href={`/schedule/${today.toLowerCase()}`} className="mt-4 inline-block text-sm text-maroon underline underline-offset-4">
              All of {today} →
            </Link>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <p className="section-label">Featured shows</p>
              <Link href="/shows" className="shrink-0 text-sm text-maroon hover:underline underline-offset-4">
                All {shows.length}
              </Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {featured.map((show) => (
                <Link key={show.slug} href={`/shows/${show.slug}`} className="group">
                  <Card className="h-full transition-colors group-hover:border-maroon">
                    <CardContent className="flex flex-col gap-1.5">
                      {show.type && <span className="tag w-fit">{show.type}</span>}
                      <h3 className="card-title group-hover:text-maroon">{show.name}</h3>
                      <p className="line-clamp-2 text-sm text-grey">{show.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 3 — Open Door feature */}
      {openDoor && (
        <section className="border-y border-line bg-cream-lt">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <span className="tag-station tag">Open Door</span>
            <h2 className="headline mt-4 max-w-2xl">
              Where everyone finds a place
            </h2>
            <p className="lead mt-3 max-w-2xl">
              CHMR&apos;s newsmagazine on newcomer, immigrant, refugee and international student
              issues in Newfoundland and Labrador — funded by the Community Radio Fund of Canada
              through the Local Journalism Initiative. Tuesdays at 5pm and Sundays at 9pm.
            </p>
            <Button asChild className="mt-6">
              <Link href="/open-door">Read the stories</Link>
            </Button>
          </div>
        </section>
      )}

      {/* Band 4 — get involved + events */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="section-label">Get involved</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GET_INVOLVED_CARDS.map(({ href, label, description, icon: Icon }) => (
              <Link key={href} href={href} className="group">
                <Card className="h-full transition-colors group-hover:border-maroon">
                  <CardContent className="flex flex-col gap-2">
                    <Icon className="size-5 text-maroon" aria-hidden />
                    <h3 className="card-title group-hover:text-maroon">{label}</h3>
                    <p className="text-sm text-grey">{description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Band 5 — social */}
      <section className="border-t border-line bg-cream-lt">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="section-label">Follow along</p>
          <div className="mt-4 flex flex-wrap gap-6 text-sm font-bold">
            <a href={externalLinks.facebook} target="_blank" rel="noreferrer" className="text-maroon hover:underline underline-offset-4">
              Facebook
            </a>
            <a href={externalLinks.facebookNews} target="_blank" rel="noreferrer" className="text-maroon hover:underline underline-offset-4">
              Facebook — News
            </a>
            <a href={externalLinks.twitter} target="_blank" rel="noreferrer" className="text-maroon hover:underline underline-offset-4">
              Twitter / X
            </a>
          </div>
        </div>
      </section>

      {/* Band 6 — support */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <p className="section-label justify-center">Support CHMR</p>
          <h2 className="headline mt-4">Volunteer-run. Listener-supported.</h2>
          <p className="lead mx-auto mt-3 max-w-xl">
            CHMR runs on volunteer hours and listener support. Become a member, make a donation,
            or sponsor a show — every bit keeps the signal on.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/support/donate">Donate now</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/support">Become a member</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
