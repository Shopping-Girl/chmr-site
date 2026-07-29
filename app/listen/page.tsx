import type { Metadata } from 'next';
import Link from 'next/link';
import { station, streamUrl, streamIsSecure } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Listen',
  description: "How to hear CHMR-FM 93.5 — over the air, on cable, online, or in any streaming app.",
};

export default function ListenPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">How to listen</h1>
      <p className="lead mt-4">CHMR-FM broadcasts to the greater St. John&apos;s area, and streams everywhere else.</p>

      <ul className="mt-8 divide-y divide-line">
        <li className="py-4">
          <h2 className="card-title">FM radio</h2>
          <p className="mt-1 text-[15px] text-grey">Tune to {station.frequency} FM anywhere in the greater St. John&apos;s area.</p>
        </li>
        <li className="py-4">
          <h2 className="card-title">Cable</h2>
          <p className="mt-1 text-[15px] text-grey">Channel 942 on participating cable systems.</p>
        </li>
        <li className="py-4">
          <h2 className="card-title">Online</h2>
          <p className="mt-1 text-[15px] text-grey">
            Press play in the player bar at the bottom of any page on this site.
            {!streamIsSecure && ' It opens the stream in a new tab for now — see the note below.'}
          </p>
        </li>
      </ul>

      {!streamIsSecure && (
        <div className="callout mt-8">
          <h2 className="card-title">Why the player opens a new tab</h2>
          <p className="mt-2 text-[15px]">
            The station&apos;s stream server doesn&apos;t have a secure (HTTPS) address yet, and
            browsers block a secure page like this one from playing insecure audio in place. The
            link still works — it just opens a new tab rather than playing inline. Once the
            stream has an HTTPS address, this becomes a normal in-page player automatically; no
            other change is needed. See <em>StreamAddress.MD</em> in the project repo for what
            that involves.
          </p>
        </div>
      )}

      <p className="mt-8 text-sm text-grey">
        Direct stream address: <code className="rounded-sm bg-cream-lt px-1.5 py-0.5">{streamUrl}</code>
      </p>

      <p className="mt-6 text-sm text-grey">
        Want a specific show whenever you like? Podcast feeds are coming once the episode
        archive is built — see{' '}
        <Link href="/listen/podcasts" className="text-maroon underline underline-offset-4">
          Podcasts
        </Link>
        .
      </p>
    </div>
  );
}
