import Link from 'next/link';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ListenLiveButton } from '@/components/listen-live-button';
import {
  getNowAndNext,
  getShow,
  getShowsOnAir,
} from '@/lib/content';
import { HoldingHome } from '@/components/holding-home';
import { externalLinks, homepageLive, settings, station } from '@/lib/config';
import { displayTime } from '@/lib/time';
import { gradientFor } from '@/lib/show-visuals';
import { cn } from '@/lib/utils';

export const revalidate = 300;

const OPEN_DOOR_BLURB =
  "CHMR's current affairs programme on newcomer, immigrant, refugee and international student issues in the province, funded by the Community Radio Fund of Canada through the Local Journalism Initiative.";

function truncate(text: string, max: number) {
  const clean = text.trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
}

export default async function HomePage() {
  // Holding page while the rebuild is in progress — see homepageLive in
  // lib/config.ts. The full homepage below is untouched and returns when the
  // flag flips. The on-air data is fetched either way, so the placeholder is
  // still showing something real.
  if (!homepageLive) {
    const { current, upcoming } = await getNowAndNext(1);
    return <HoldingHome current={current} next={upcoming[0] ?? null} />;
  }

  const [{ current, upcoming }, shows] = await Promise.all([
    getNowAndNext(3),
    getShowsOnAir(),
  ]);

  const currentShow = current?.slug ? await getShow(current.slug) : null;
  const currentDescription = current?.href === '/open-door' ? OPEN_DOOR_BLURB : currentShow?.description;
  const featured = shows.filter((s) => s.description).slice(0, 4);

  return (
    <>
      {/* Visually-hidden — the mockup's homepage has no separate hero band,
          but the page still needs exactly one real <h1>. */}
      <h1 className="sr-only">
        {station.name} {station.frequency} — {station.tagline}
      </h1>

      {/* Band 1 — on air now + up next */}
      <section className="bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            {/* On air now */}
            <div className="flex flex-col overflow-hidden rounded-[4px] border border-line bg-white sm:flex-row">
              <div
                className={cn(
                  'relative aspect-[16/10] w-full shrink-0 bg-gradient-to-br sm:aspect-auto sm:w-[230px]',
                  current && !current.open
                    ? gradientFor(current.href === '/open-door' ? 'open-door' : (current.slug ?? current.programme))
                    : 'from-grey-lt to-grey'
                )}
              >
                {currentShow?.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={currentShow.image} alt="" className="absolute inset-0 size-full object-cover" />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="size-2 shrink-0 rounded-full bg-live" aria-hidden />
                  <span className="font-extrabold tracking-wide text-live uppercase">
                    {current ? 'On air now' : 'Off air'}
                  </span>
                  {current && (
                    <span className="font-mono text-grey">
                      {displayTime(current.start)} – {displayTime(current.end)}
                    </span>
                  )}
                </div>

                <h2 className="card-title text-2xl">
                  {!current
                    ? 'Automated overnight music'
                    : current.open
                      ? 'Slot available'
                      : current.programme}
                </h2>

                <div className="flex flex-wrap gap-1.5">
                  {current?.type && <span className="tag">{current.type}</span>}
                  {current?.href === '/open-door' && <span className="tag-station tag">Local Journalism</span>}
                </div>

                <p className="text-sm text-grey">
                  {current?.open
                    ? 'This time is unclaimed — apply to host and it could be your show.'
                    : (currentDescription ?? (current ? 'No description yet.' : 'Nothing scheduled overnight — check the full schedule.'))}
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  <ListenLiveButton size="sm" />
                  {current?.open ? (
                    <Button asChild size="sm" variant="outline">
                      <Link href="/get-involved/host-a-show">Apply to host</Link>
                    </Button>
                  ) : current?.href ? (
                    <Button asChild size="sm" variant="outline">
                      <Link href={current.href}>{current.href === '/open-door' ? 'All stories' : 'Show page'}</Link>
                    </Button>
                  ) : (
                    <Button asChild size="sm" variant="outline">
                      <Link href="/schedule">Full schedule</Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Up next today */}
            <div className="rounded-[4px] border border-line bg-white p-6">
              <p className="eyebrow text-grey">Up next today</p>
              <ol className="mt-3 divide-y divide-line">
                {upcoming.map((block, i) => (
                  <li key={`${block.day}-${block.start}-${i}`} className="py-3">
                    <p className="font-mono text-xs text-grey">{displayTime(block.start)}</p>
                    {block.open ? (
                      <Link href="/get-involved/host-a-show" className="font-bold text-maroon underline-offset-4 hover:underline">
                        Slot available
                      </Link>
                    ) : block.href ? (
                      <Link href={block.href} className="font-bold hover:text-maroon hover:underline underline-offset-4">
                        {block.programme}
                      </Link>
                    ) : (
                      <span className="font-bold">{block.programme}</span>
                    )}
                    <p className="mt-0.5 text-sm text-grey">
                      {block.open ? 'Apply to host a show →' : ''}
                    </p>
                  </li>
                ))}
              </ol>
              <Link href="/schedule" className="mt-4 inline-block text-sm font-bold text-maroon underline-offset-4 hover:underline">
                Full schedule →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* News band — off by default (settings.newsBandEnabled) */}
      {settings.newsBandEnabled && (
        <section className="border-b border-line bg-surface-lt">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <p className="section-label">News</p>
            <p className="mt-3 text-grey">The newsroom&apos;s latest stories will appear here.</p>
          </div>
        </section>
      )}

      {/* Band 2 — more shows to discover */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-baseline justify-between gap-4">
          <p className="section-label">More shows to discover</p>
          <Link href="/shows" className="shrink-0 text-sm text-maroon hover:underline underline-offset-4">
            All {shows.length} →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((show) => (
            <Link key={show.slug} href={`/shows/${show.slug}`} className="group">
              <div className="overflow-hidden rounded-[4px] border border-line transition-colors group-hover:border-maroon">
                <div className={cn('relative aspect-[16/10] bg-gradient-to-br', gradientFor(show.slug))}>
                  {show.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={show.image} alt="" className="absolute inset-0 size-full object-cover" />
                  )}
                  <span className="absolute bottom-3 left-3 flex size-9 items-center justify-center rounded-full bg-white/95">
                    <Play className="size-3 translate-x-px fill-maroon text-maroon" />
                  </span>
                </div>
                <div className="p-4">
                  {show.airings[0] && (
                    <p className="eyebrow text-grey">
                      {show.airings[0].day.slice(0, 3)} {displayTime(show.airings[0].start)}
                    </p>
                  )}
                  <h3 className="card-title mt-1 group-hover:text-maroon">{show.name}</h3>
                  {show.type && <span className="tag mt-1.5 inline-block">{show.type}</span>}
                  <p className="mt-1.5 line-clamp-2 text-sm text-grey">{show.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Band 3 — Open Door flagship */}
      <section className="border-y border-line bg-surface-lt">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex aspect-[4/3] flex-col justify-center rounded-[4px] bg-gradient-to-br from-[#2E5266] to-[#12303d] p-10 text-white">
            <p className="eyebrow text-surface">Local Journalism Initiative</p>
            <p className="mt-3 text-4xl font-extrabold tracking-tight">Open Door</p>
            <div className="mt-4 h-[2px] w-14 bg-maroon-lt" aria-hidden />
            <p className="mt-4 italic text-white/85">where everyone finds a place</p>
          </div>
          <div>
            <p className="section-label">Our flagship programme</p>
            <p className="mt-4 text-[15px] text-grey">{OPEN_DOOR_BLURB}</p>
            <p className="mt-3 text-[15px] font-bold">Tuesdays at 5pm and Sundays at 9pm.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/open-door">Listen to Open Door</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/open-door/tip">Send a story tip</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4 — Media Portal + What's on */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2">
          <div>
            <p className="section-label">From the Media Portal</p>
            <div className="mt-5 rounded-[4px] border border-line bg-surface-lt p-8">
              <span className="tag">Coming later</span>
              <h3 className="card-title mt-3">Contributor stories are on their way</h3>
              <p className="mt-2 text-sm text-grey">
                Features, columns and reviews from CHMR contributors — the Media Portal launches
                in a later phase, once there&apos;s an editor to run it.
              </p>
              <Link href="/media-portal" className="mt-4 inline-block text-sm font-bold text-maroon underline-offset-4 hover:underline">
                Learn more →
              </Link>
            </div>
          </div>
          <div>
            <p className="section-label">What&apos;s on</p>
            <div className="mt-5 rounded-[4px] border border-line p-8">
              <p className="text-sm text-grey">
                Community events and on-air announcements, submitted by listeners and volunteers.
              </p>
              <Link href="/events" className="mt-3 inline-block text-sm font-bold text-maroon underline-offset-4 hover:underline">
                See what&apos;s on →
              </Link>
            </div>
            <div className="callout mt-6">
              <p className="card-title">Got a show idea?</p>
              <p className="mt-1 text-[15px]">We have open slots right now — training takes an afternoon.</p>
              <Button asChild size="sm" className="mt-3">
                <Link href="/get-involved/host-a-show">Apply to host</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5 — social */}
      <section className="border-t border-line bg-surface-lt">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="section-label">Follow CHMR</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={cn('aspect-square rounded-[4px] bg-gradient-to-br', gradientFor(`social-${i}`))} aria-hidden />
            ))}
            <div className="flex flex-col items-center justify-center gap-2 rounded-[4px] border border-line bg-white p-4 text-center">
              <p className="text-sm font-bold">Facebook · Twitter/X</p>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline">
                  <a href={externalLinks.facebook} target="_blank" rel="noreferrer">Follow</a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 6 — support */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="section-label">Keep CHMR on the air</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[4px] border border-line p-6">
              <h3 className="card-title">Become a member</h3>
              <p className="mt-2 text-sm text-grey">
                Public membership, no voting rights required — a free tier for anyone who&apos;s unwaged.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link href="/support">Join</Link>
              </Button>
            </div>
            <div className="rounded-[4px] border border-line p-6">
              <h3 className="card-title">Donate</h3>
              <p className="mt-2 text-sm text-grey">
                One-time or monthly, straight from this page — every dollar keeps a volunteer-run
                station broadcasting.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link href="/support/donate">Give now</Link>
              </Button>
            </div>
            <div className="rounded-[4px] border border-line p-6">
              <h3 className="card-title">Sponsor a show</h3>
              <p className="mt-2 text-sm text-grey">
                Reach the greater St. John&apos;s area. Rates available on request.
              </p>
              <Button asChild size="sm" variant="outline" className="mt-4">
                <Link href="/support/sponsor">See rates</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
