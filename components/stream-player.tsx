'use client';

import Link from 'next/link';
import { Loader2, Pause, Play, Volume2, VolumeX, ExternalLink } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { station, streamUrl, streamIsSecure } from '@/lib/config';
import { useStream } from '@/components/stream-provider';
import type { NowNextBlock } from '@/lib/content';
import { displayTime } from '@/lib/time';
import { cn } from '@/lib/utils';

/**
 * Fixed listen bar, mounted in the root layout so playback survives navigation.
 * Matches CHMR_website_brief.md §3: live dot, 40px play circle, what's on air,
 * what's playing, what's next, a link onward. `current`/`next` come from the
 * real schedule (lib/content.ts#getNowAndNext, computed server-side in
 * app/layout.tsx) — never from stream metadata, which the station's Icecast
 * source doesn't send at all yet (see StreamAddress.MD). The actual track
 * playing degrades gracefully rather than erroring or inventing a title.
 *
 * Until the station's Icecast server has an HTTPS endpoint, an in-page
 * <audio> element cannot load the stream at all — browsers block insecure
 * media inside a secure page. Rather than ship a play button that silently
 * fails, this offers the link that does work instead, since navigating away
 * is exempt from mixed-content rules. Setting NEXT_PUBLIC_STREAM_URL to an
 * https:// URL switches the real in-page player on; no code change needed.
 */
export function StreamPlayer({
  current,
  next,
}: {
  current: NowNextBlock | null;
  next: NowNextBlock | null;
}) {
  const { state, toggle, volume, setVolume, muted, setMuted } = useStream();

  const onAirLabel = !current
    ? `${station.name} ${station.frequency}`
    : current.open
      ? 'Slot available'
      : current.programme;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center gap-4 bg-ink px-4 text-white sm:gap-[22px] sm:px-[26px]">
      <div className="flex shrink-0 items-center gap-2">
        <span
          className={cn(
            'size-[9px] shrink-0 rounded-full bg-live shadow-[0_0_0_4px_rgba(214,40,40,0.28)]',
            state !== 'playing' && 'opacity-50'
          )}
          aria-hidden
        />
        <span className="hidden text-[11.5px] font-extrabold tracking-[.13em] text-white sm:inline">
          LIVE
        </span>
      </div>

      {streamIsSecure ? (
        <button
          type="button"
          onClick={toggle}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-maroon transition-colors hover:bg-maroon-lt"
          aria-label={state === 'playing' ? 'Pause live stream' : 'Play live stream'}
        >
          {state === 'loading' ? (
            <Loader2 className="size-4 animate-spin" />
          ) : state === 'playing' ? (
            <Pause className="size-4 fill-white" />
          ) : (
            <Play className="size-4 translate-x-px fill-white" />
          )}
        </button>
      ) : (
        <a
          href={streamUrl}
          target="_blank"
          rel="noreferrer"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-maroon transition-colors hover:bg-maroon-lt"
          aria-label="Open the live stream in a new tab"
        >
          <Play className="size-4 translate-x-px fill-white" />
        </a>
      )}

      <div className="hidden min-w-[190px] flex-col leading-tight sm:flex">
        <span className="text-[10px] font-bold tracking-[.14em] text-[#B9B9B9]">ON AIR</span>
        <span className="truncate text-[14.5px] font-bold">{onAirLabel}</span>
      </div>

      <div className="hidden h-[30px] w-px bg-[#3D3D3D] sm:block" />

      <div className="min-w-0 flex-1 truncate text-[13px] text-[#D8D8D8]">
        {state === 'error'
          ? 'Stream unavailable — please try again shortly.'
          : state === 'loading'
            ? 'Connecting…'
            : streamIsSecure
              ? station.tagline
              : 'Opens in a new tab — mobile data may apply.'}
      </div>

      {next && (
        <div className="hidden min-w-[170px] flex-col items-end leading-tight text-right lg:flex">
          <span className="text-[10px] font-bold tracking-[.14em] text-[#B9B9B9]">
            UP NEXT · {displayTime(next.start)}
          </span>
          <span className="truncate text-[13px] font-semibold">
            {next.open ? 'Slot available' : next.programme}
          </span>
        </div>
      )}

      <Link
        href="/schedule"
        className="hidden shrink-0 items-center gap-1.5 text-xs text-[#C9C9C9] hover:text-white md:flex"
      >
        Full schedule
      </Link>

      {streamIsSecure ? (
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => setMuted(!muted)}
            className="flex size-8 items-center justify-center rounded-full text-[#C9C9C9] hover:text-white"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
          <Slider
            value={[muted ? 0 : volume * 100]}
            onValueChange={([v]) => {
              setVolume(v / 100);
              if (v > 0) setMuted(false);
            }}
            max={100}
            step={1}
            className="w-20"
            aria-label="Volume"
          />
        </div>
      ) : (
        <a
          href={streamUrl}
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-1.5 text-xs text-[#C9C9C9] hover:text-white sm:flex"
        >
          Listen <ExternalLink className="size-3" />
        </a>
      )}
    </div>
  );
}
