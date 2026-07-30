import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EpisodeList } from '@/components/episode-list';
import { EPISODES, episodeMinutes, getEpisode } from '@/lib/open-door';

/**
 * A page per Open Door story, so a single story can be shared on its own
 * rather than as "somewhere on the Open Door page". Everything here is real:
 * the title and description are the station's own text from
 * content/pages/open-door.md, the audio is the actual recording, and the
 * length is measured from the file. There are no publication dates in the
 * source, so none are shown.
 *
 * `/open-door/tip` is a static sibling route and wins over this dynamic
 * segment, so the tip form is unaffected.
 */

export function generateStaticParams() {
  return EPISODES.map((episode) => ({ slug: episode.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const episode = getEpisode(slug);
  if (!episode) return {};

  return {
    title: episode.title,
    description: episode.description,
    // Shared links are the whole point of this page existing, so the preview
    // card carries the story's own title and blurb rather than the site's.
    openGraph: {
      title: episode.title,
      description: episode.description,
      type: 'article',
    },
  };
}

export default async function OpenDoorStoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const episode = getEpisode(slug);
  if (!episode) notFound();

  const others = EPISODES.filter((e) => e.slug !== episode.slug);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:py-12">
      <Link
        href="/open-door"
        className="inline-flex items-center gap-1.5 text-[13px] font-bold tracking-[.04em] text-maroon uppercase underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Open Door
      </Link>

      <h1 className="page-title mt-5 text-[34px] leading-[1.12] md:text-[40px]">{episode.title}</h1>

      {/* The same player used on the index. No "min listen" label above it —
          the player prints the real duration a few pixels below, and a rounded
          "8 min" next to an exact "7:52" reads as a mistake. The description is
          suppressed here too; it's the body text directly underneath. */}
      <div className="mt-6">
        <EpisodeList
          episodes={[episode]}
          showLatestFlag={false}
          linkTitles={false}
          showDescriptions={false}
        />
      </div>

      <p className="mt-8 text-[16px] leading-[1.6]">{episode.description}</p>

      <div className="mt-10 border-t border-line pt-8">
        <p className="section-label">More from Open Door</p>
        <ul className="mt-5 flex flex-col gap-3">
          {others.map((other) => (
            <li key={other.slug}>
              <Link href={`/open-door/${other.slug}`} className="group block">
                <h2 className="card-title text-[17px] group-hover:text-maroon">{other.title}</h2>
                <p className="caption mt-1 font-mono">{episodeMinutes(other)} min listen</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10">
        <Button asChild variant="outline">
          <Link href="/open-door/tip">Send a story tip</Link>
        </Button>
      </div>
    </article>
  );
}
