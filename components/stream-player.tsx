'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, Volume2, VolumeX, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { station, streamUrl, streamIsSecure } from '@/lib/config';
import { cn } from '@/lib/utils';

type State = 'idle' | 'loading' | 'playing' | 'error';

/**
 * Fixed listen bar, mounted in the root layout so playback survives navigation.
 *
 * Until the station's Icecast server has an HTTPS endpoint (see StreamAddress.MD)
 * an in-page <audio> element cannot load the stream at all — browsers block
 * insecure media inside a secure page. Rather than ship a play button that
 * silently fails, we detect that case and offer the link that does work, since
 * navigating away is exempt from mixed-content rules.
 *
 * Setting NEXT_PUBLIC_STREAM_URL to an https:// URL switches the real player on.
 */
export function StreamPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<State>('idle');
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;

    if (state === 'playing' || state === 'loading') {
      audio.pause();
      // A live stream has no meaningful paused position — drop the connection
      // instead of buffering silently in the background.
      audio.removeAttribute('src');
      audio.load();
      setState('idle');
      return;
    }

    setState('loading');
    try {
      // Cache-bust so a resumed session gets the live edge, not a stale buffer.
      audio.src = `${streamUrl}${streamUrl.includes('?') ? '&' : '?'}_=${Date.now()}`;
      await audio.play();
      setState('playing');
    } catch {
      setState('error');
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:gap-4">
        {streamIsSecure ? (
          <>
            <audio
              ref={audioRef}
              preload="none"
              onPlaying={() => setState('playing')}
              onWaiting={() => setState('loading')}
              onError={() => setState('error')}
            />
            <Button
              onClick={toggle}
              size="icon"
              className="size-11 shrink-0 rounded-full"
              aria-label={state === 'playing' ? 'Pause live stream' : 'Play live stream'}
            >
              {state === 'loading' ? (
                <Loader2 className="size-5 animate-spin" />
              ) : state === 'playing' ? (
                <Pause className="size-5" />
              ) : (
                <Play className="size-5 translate-x-px" />
              )}
            </Button>
          </>
        ) : (
          <Button asChild size="icon" className="size-11 shrink-0 rounded-full">
            <a
              href={streamUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open the live stream in a new tab"
            >
              <Play className="size-5 translate-x-px" />
            </a>
          </Button>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'size-2 shrink-0 rounded-full',
                state === 'playing' ? 'animate-pulse bg-primary' : 'bg-muted-foreground/40'
              )}
              aria-hidden
            />
            <p className="truncate text-sm font-semibold">
              {station.name} {station.frequency} — Live
            </p>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {state === 'error'
              ? 'Stream unavailable. Please try again shortly.'
              : state === 'loading'
                ? 'Connecting…'
                : streamIsSecure
                  ? station.tagline
                  : 'Opens in a new tab'}
          </p>
        </div>

        {streamIsSecure ? (
          <div className="hidden items-center gap-2 sm:flex">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </Button>
            <Slider
              value={[muted ? 0 : volume * 100]}
              onValueChange={([v]) => {
                setVolume(v / 100);
                if (v > 0) setMuted(false);
              }}
              max={100}
              step={1}
              className="w-24"
              aria-label="Volume"
            />
          </div>
        ) : (
          <a
            href={streamUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground sm:flex"
          >
            Listen <ExternalLink className="size-3" />
          </a>
        )}
      </div>
    </div>
  );
}
