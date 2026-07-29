import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Globe, Mail } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getShow, getShows, getSchedule, isFiller, programmeSlug } from '@/lib/content';

export const dynamicParams = false;

export async function generateStaticParams() {
  const shows = await getShows();
  return shows.filter((s) => !isFiller(s.name)).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const show = await getShow(slug);
  if (!show) return {};
  return {
    title: show.name,
    description: show.description ? show.description.slice(0, 160) : `${show.name} on CHMR-FM 93.5.`,
  };
}

export default async function ShowPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [show, schedule] = await Promise.all([getShow(slug), getSchedule()]);
  if (!show) notFound();

  const onAir = schedule.programmes
    .filter((p) => !isFiller(p))
    .some((p) => programmeSlug(p) === show.slug);

  const websites = show.links.filter((l) => l.type === 'website');
  const emails = show.links.filter((l) => l.type === 'email');

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Link
        href="/shows"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All shows
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">{show.name}</h1>
          {!onAir && <Badge variant="outline">Past programme</Badge>}
        </div>

        {show.airings.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {show.airings.map((a, i) => (
              <li
                key={`${a.day}-${a.start}-${i}`}
                className="rounded-md border border-border bg-card px-3 py-1.5 font-mono text-sm"
              >
                {a.day} {a.start}–{a.end}
              </li>
            ))}
          </ul>
        )}
      </header>

      {show.image && (
        <img
          src={show.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="mt-8 max-h-80 rounded-md border border-border object-contain"
        />
      )}

      {show.description ? (
        <div className="prose mt-8">
          {show.description.split('\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      ) : (
        <p className="mt-8 text-muted-foreground">
          A description for this programme hasn&apos;t been written yet.{' '}
          <Link href="/contact" className="text-primary underline underline-offset-4">
            Get in touch
          </Link>{' '}
          if you host it and would like one added.
        </p>
      )}

      {(websites.length > 0 || emails.length > 0) && (
        <>
          <Separator className="my-8" />
          <ul className="space-y-2 text-sm">
            {websites.map((l) => (
              <li key={l.value} className="flex items-center gap-2">
                <Globe className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <a
                  href={l.value}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline underline-offset-4 break-all"
                >
                  {l.label ?? l.value}
                </a>
              </li>
            ))}
            {emails.map((l) => (
              <li key={l.value} className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <a
                  href={`mailto:${l.value}`}
                  className="text-primary underline underline-offset-4 break-all"
                >
                  {l.value}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
