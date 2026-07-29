'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { streamUrl, streamIsSecure } from '@/lib/config';

export type StreamState = 'idle' | 'loading' | 'playing' | 'error';

type StreamContextValue = {
  state: StreamState;
  toggle: () => void;
  volume: number;
  setVolume: (v: number) => void;
  muted: boolean;
  setMuted: (m: boolean) => void;
};

const StreamContext = createContext<StreamContextValue | null>(null);

/**
 * Owns the single <audio> element for the whole site. Mounted once in the root
 * layout so playback survives client-side navigation between pages (brief
 * requirement #1) — a header button and the fixed bottom player bar both read
 * and control this one context rather than each managing their own element,
 * which would otherwise play the stream twice.
 */
export function StreamProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<StreamState>('idle');
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  async function toggle() {
    if (!streamIsSecure) return; // handled by a plain link to streamUrl instead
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
    <StreamContext.Provider value={{ state, toggle, volume, setVolume, muted, setMuted }}>
      {streamIsSecure && (
        <audio
          ref={audioRef}
          preload="none"
          onPlaying={() => setState('playing')}
          onWaiting={() => setState('loading')}
          onError={() => setState('error')}
        />
      )}
      {children}
    </StreamContext.Provider>
  );
}

export function useStream() {
  const ctx = useContext(StreamContext);
  if (!ctx) throw new Error('useStream must be used within StreamProvider');
  return ctx;
}
