'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Episode } from '@/lib/open-door';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function EpisodeRow({
  episode,
  isLatest,
  linkTitle,
  showDescription,
  playing,
  onPlay,
  onPause,
}: {
  episode: Episode;
  isLatest: boolean;
  linkTitle: boolean;
  showDescription: boolean;
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(episode.durationSeconds);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!playing) audioRef.current?.pause();
  }, [playing]);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      onPause();
      return;
    }
    onPlay();
    setLoading(true);
    try {
      await audio.play();
    } finally {
      setLoading(false);
    }
  }

  function seek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Number(e.target.value);
    setCurrentTime(audio.currentTime);
  }

  return (
    <li
      className={cn(
        'rounded-[4px] border p-4',
        playing ? 'border-2 border-maroon' : 'border-line'
      )}
    >
      <audio
        ref={audioRef}
        src={episode.audioUrl}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={onPause}
      />
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? `Pause ${episode.title}` : `Play ${episode.title}`}
          className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-maroon text-white hover:bg-maroon-dk disabled:opacity-60"
          disabled={loading}
        >
          {playing ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 translate-x-px fill-current" />}
        </button>
        <div className="min-w-0 flex-1">
          {isLatest && <p className="eyebrow mb-1 text-maroon">Latest</p>}
          {/* The title is the permalink — every story has its own page, so a
              single story can be shared without sending people to a list.
              On the story's own page it isn't a link to itself. */}
          <h3 className="card-title">
            {linkTitle ? (
              <Link
                href={`/open-door/${episode.slug}`}
                className="underline-offset-4 hover:text-maroon hover:underline"
              >
                {episode.title}
              </Link>
            ) : (
              episode.title
            )}
          </h3>
          {showDescription && <p className="mt-1 text-sm text-grey">{episode.description}</p>}
        </div>
        {!playing && (
          <span className="shrink-0 font-mono text-xs text-grey">{formatTime(episode.durationSeconds)}</span>
        )}
      </div>

      {playing && (
        <div className="mt-3 flex items-center gap-3 pl-13">
          <input
            type="range"
            min={0}
            max={duration || episode.durationSeconds}
            value={currentTime}
            onChange={seek}
            className="h-1.5 flex-1 accent-maroon"
            aria-label={`Seek ${episode.title}`}
          />
          <span className="shrink-0 font-mono text-xs text-grey">
            {formatTime(currentTime)} / {formatTime(duration || episode.durationSeconds)}
          </span>
        </div>
      )}
    </li>
  );
}

/**
 * Real audio, real durations, real descriptions — the three MP3s that
 * actually exist in capture/uploads for Open Door (brief phase 4's episode
 * archive doesn't exist as a system yet, but these three recordings do).
 * No "load more": there is nothing more to load yet, so it isn't offered.
 */
export function EpisodeList({
  episodes,
  showLatestFlag = true,
  linkTitles = true,
  showDescriptions = true,
}: {
  episodes: Episode[];
  /** Off when the list is a single story on its own page — nothing to be latest of. */
  showLatestFlag?: boolean;
  /** Off on a story's own page, where the title would link to itself. */
  linkTitles?: boolean;
  /** Off where the page already prints the description as body text. */
  showDescriptions?: boolean;
}) {
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);

  return (
    <ol className="flex flex-col gap-3">
      {episodes.map((episode, i) => (
        <EpisodeRow
          key={episode.slug}
          episode={episode}
          isLatest={showLatestFlag && i === 0}
          linkTitle={linkTitles}
          showDescription={showDescriptions}
          playing={playingSlug === episode.slug}
          onPlay={() => setPlayingSlug(episode.slug)}
          onPause={() => setPlayingSlug((s) => (s === episode.slug ? null : s))}
        />
      ))}
    </ol>
  );
}
