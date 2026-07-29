import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Podcasts',
  description: 'CHMR show podcast feeds — coming once the episode archive exists.',
};

/**
 * Phase 4 (brief §15): podcast feeds are generated from the episode archive,
 * which doesn't exist yet — it needs object storage and a way to record shows
 * off air (open question, brief §17.7). Keeping the URL live rather than
 * 404ing it, since /listen links here.
 */
export default function PodcastsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <p className="section-label">Coming later</p>
      <h1 className="page-title mt-3">Podcasts</h1>
      <p className="lead mt-4">
        Once CHMR has a running episode archive, every show gets its own podcast feed here —
        indexed automatically on Apple Podcasts and Spotify.
      </p>
      <p className="mt-6 text-sm text-grey">
        In the meantime, see what&apos;s airing on the{' '}
        <Link href="/schedule" className="text-maroon underline underline-offset-4">
          full schedule
        </Link>{' '}
        or browse <Link href="/shows" className="text-maroon underline underline-offset-4">all shows</Link>.
      </p>
    </div>
  );
}
