import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { getShows, getSchedule, isFiller, programmeSlug } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Shows',
  description: 'Every programme on CHMR-FM 93.5 — music, spoken word and community radio.',
};

export const revalidate = 3600;

export default async function ShowsPage() {
  const [shows, schedule] = await Promise.all([getShows(), getSchedule()]);

  const onAirSlugs = new Set(
    schedule.programmes.filter((p) => !isFiller(p)).map((p) => programmeSlug(p))
  );

  const onAir = shows.filter((s) => onAirSlugs.has(s.slug) && !isFiller(s.name));
  const archived = shows.filter((s) => !onAirSlugs.has(s.slug) && !isFiller(s.name));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="mb-10">
        <h1 className="page-title">Shows</h1>
        {/* Not all of it is local, and the schedule shows it: Democracy Now!,
            Terra Informa, This Way Out, Alternative Radio and the Putumayo
            World Music Hour are all syndicated in from elsewhere. */}
        <p className="lead mt-4">
          Hosted by volunteers from Memorial University and the wider St. John&apos;s community,
          alongside syndicated programmes from across Canada and further afield.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {onAir.map((show) => (
          <Link key={show.slug} href={`/shows/${show.slug}`} className="group">
            <Card className="h-full transition-colors group-hover:border-maroon">
              <CardContent className="flex h-full flex-col gap-2">
                {show.type && <span className="tag w-fit">{show.type}</span>}
                <h2 className="card-title group-hover:text-maroon">{show.name}</h2>
                {show.airings.length > 0 && (
                  <p className="font-mono text-xs text-grey">
                    {show.airings.map((a) => `${a.day.slice(0, 3)} ${a.start}`).join(' · ')}
                  </p>
                )}
                {show.description && (
                  <p className="line-clamp-3 text-sm text-grey">{show.description}</p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {archived.length > 0 && (
        <section className="mt-16">
          <div className="flex items-baseline gap-3">
            <h2 className="headline">Past programmes</h2>
            <span className="tag">{archived.length}</span>
          </div>
          <p className="caption mt-2 max-w-2xl">
            Shows described on the old site that no longer hold a slot in the current schedule.
            Kept here so the archive stays intact.
          </p>
          <ul className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {archived.map((show) => (
              <li key={show.slug}>
                <Link
                  href={`/shows/${show.slug}`}
                  className="text-sm text-grey hover:text-maroon hover:underline underline-offset-4"
                >
                  {show.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
