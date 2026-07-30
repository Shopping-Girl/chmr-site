import Link from 'next/link';
import { ListenLiveButton } from '@/components/listen-live-button';
import { FacebookFeed } from '@/components/facebook-feed';
import { externalLinks, station } from '@/lib/config';
import { displayTime } from '@/lib/time';
import type { NowNextBlock } from '@/lib/content';

/**
 * Temporary homepage while the rebuild is in progress (`homepageLive` in
 * lib/config.ts). The full six-band homepage is built and untouched behind
 * that flag.
 *
 * One job: whatever else is unfinished, the radio still works. So what's on
 * air right now is the largest thing on the page, the stream is one tap away,
 * and everything else is a short honest note plus the places the station is
 * already active.
 *
 * The on-air block is real — derived from the live schedule sheet, same as
 * the player bar — so this page is never lying even while it's a placeholder.
 */
export function HoldingHome({ current, next }: { current: NowNextBlock | null; next: NowNextBlock | null }) {
  // An unclaimed slot is a real schedule state, but "Slot available" set at
  // 64px is a terrible front door for the station — it reads as an error. On
  // this page an open or filler block becomes the station's own name, with the
  // recruitment ask kept as a quiet line rather than the headline.
  const named = current && !current.open && !current.filler ? current : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center md:py-24">
      <p className="section-label justify-center before:hidden after:hidden">
        {named ? 'On air now' : 'On air'}
      </p>

      {named ? (
        <>
          <h1 className="mt-5 text-[46px] leading-[1.05] font-extrabold tracking-tight md:text-[64px]">
            {named.href ? (
              <Link href={named.href} className="hover:text-maroon">
                {named.programme}
              </Link>
            ) : (
              named.programme
            )}
          </h1>
          <p className="mt-4 font-mono text-[15px] text-grey">
            {displayTime(named.start)} — {displayTime(named.end)}
            {next && !next.open && !next.filler && (
              <>
                {' · '}
                <span className="whitespace-nowrap">
                  Up next {displayTime(next.start)} {next.programme}
                </span>
              </>
            )}
          </p>
        </>
      ) : (
        // No claim about what's playing: the stream has no now-playing
        // metadata, so "non-stop music right now" would be an assertion
        // nothing on this site can back up. The station's name and a play
        // button are both true.
        <h1 className="mt-5 text-[46px] leading-[1.05] font-extrabold tracking-tight md:text-[64px]">
          {station.name} {station.frequency}
        </h1>
      )}

      <div className="mt-9 flex justify-center">
        <ListenLiveButton size="lg" />
      </div>

      <div className="mt-14 border-t border-line pt-10">
        <p className="text-[17px] leading-[1.6]">
          <strong>Our new site is still being built.</strong> The stream is unaffected and keeps
          playing throughout.
        </p>

        <p className="mt-6 text-[15px] text-grey">
          Until then, we post most often on social.
        </p>

        <FacebookFeed />

        {/* Rendered only when the station supplies a real handle — see
            externalLinks.instagram in lib/config.ts. */}
        {externalLinks.instagram && (
          <div className="mt-5 flex justify-center">
            <a
              href={externalLinks.instagram}
              target="_blank"
              rel="noreferrer"
              className="rounded-[3px] border-2 border-maroon px-5 py-2.5 text-[13.5px] font-bold tracking-[.06em] text-maroon uppercase hover:bg-maroon/5"
            >
              Instagram
            </a>
          </div>
        )}

        <p className="caption mt-8">
          Already looking for something?{' '}
          <Link href="/schedule" className="text-maroon underline underline-offset-4">
            Schedule
          </Link>
          {' · '}
          <Link href="/shows" className="text-maroon underline underline-offset-4">
            Shows
          </Link>
          {' · '}
          <Link href="/open-door" className="text-maroon underline underline-offset-4">
            Open Door
          </Link>
          {' · '}
          <Link href="/contact" className="text-maroon underline underline-offset-4">
            Contact
          </Link>
        </p>
      </div>
    </div>
  );
}
