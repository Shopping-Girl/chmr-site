'use client';

import { Loader2, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStream } from '@/components/stream-provider';
import { streamIsSecure, streamUrl } from '@/lib/config';

/** Reusable "Listen Live" button — same shared stream context as the header
 * and the fixed player bar, so pressing this is the same as pressing those. */
export function ListenLiveButton({ size = 'default' }: { size?: 'sm' | 'default' | 'lg' }) {
  const { state, toggle } = useStream();

  if (!streamIsSecure) {
    return (
      <Button asChild size={size}>
        <a href={streamUrl} target="_blank" rel="noreferrer">
          <Play className="size-3.5 fill-current" /> Listen Live
        </a>
      </Button>
    );
  }

  return (
    <Button size={size} onClick={toggle} aria-label={state === 'playing' ? 'Pause live stream' : 'Play live stream'}>
      {state === 'loading' ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : state === 'playing' ? (
        <Pause className="size-3.5 fill-current" />
      ) : (
        <Play className="size-3.5 fill-current" />
      )}
      Listen Live
    </Button>
  );
}
