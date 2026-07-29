'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

const STORAGE_KEY = 'chmr-cookie-choice';
const REOPEN_EVENT = 'chmr:open-cookie-banner';

/** Call from anywhere (e.g. the footer's "Cookie settings" link) to reopen the banner. */
export function openCookiePreferences() {
  window.dispatchEvent(new Event(REOPEN_EVENT));
}

export function hasAcceptedAnalyticsCookies(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(STORAGE_KEY) === 'accepted';
}

/**
 * Brief §3 "Global components": shown on first visit only, Accept/Decline the
 * same size and equally findable, nothing non-essential set before a choice
 * is made, reachable again from the footer. No analytics are wired in yet
 * (brief §12: "not chosen"), so today this only gates a future one — but the
 * gate has to exist before the analytics does, not after.
 */
export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.localStorage.getItem(STORAGE_KEY)) setVisible(true);
    const reopen = () => setVisible(true);
    window.addEventListener(REOPEN_EVENT, reopen);
    return () => window.removeEventListener(REOPEN_EVENT, reopen);
  }, []);

  if (!visible) return null;

  function choose(value: 'accepted' | 'declined') {
    window.localStorage.setItem(STORAGE_KEY, value);
    setVisible(false);
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-16 z-[70] border-t border-line bg-white px-4 py-4 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          We only use strictly-necessary cookies until you say otherwise. See our{' '}
          <a href="/cookies" className="text-maroon underline underline-offset-4">
            cookie notice
          </a>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="outline" onClick={() => choose('declined')}>
            Decline
          </Button>
          <Button size="sm" onClick={() => choose('accepted')}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}
