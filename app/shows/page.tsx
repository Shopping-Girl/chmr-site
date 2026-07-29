import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Shows</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          {onAir.length} programmes currently on air, hosted by volunteers from Memorial
          University and the wider St. John&apos;s community.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {onAir.map((show) => (
          <Link key={show.slug} href={`/shows/${show.slug}`} className="group">
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardContent className="flex h-full flex-col gap-2">
                <h2 className="font-semibold group-hover:text-primary">{show.name}</h2>
                {show.airings.length > 0 && (
                  <p className="font-mono text-xs text-muted-foreground">
                    {show.airings.map((a) => `${a.day.slice(0, 3)} ${a.start}`).join(' · ')}
                  </p>
                )}
                {show.description && (
                  <p className="line-clamp-3 text-sm text-muted-foreground">{show.description}</p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {archived.length > 0 && (
        <section className="mt-16">
          <div className="flex items-baseline gap-3">
            <h2 className="text-2xl font-bold tracking-tight">Past programmes</h2>
            <Badge variant="outline">{archived.length}</Badge>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Shows described on the old site that no longer hold a slot in the current schedule.
            Kept here so the archive stays intact.
          </p>
          <ul className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {archived.map((show) => (
              <li key={show.slug}>
                <Link
                  href={`/shows/${show.slug}`}
                  className="text-sm text-muted-foreground hover:text-primary hover:underline underline-offset-4"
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
