'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

/**
 * Launch notice, shown site-wide while the rebuild is in progress. Sits above
 * the sticky header rather than below it, so it scrolls away with the page
 * instead of eating 40px of every viewport — the header still pins to the top
 * once it's gone.
 *
 * Dismissal is component state, not localStorage: this lives in the root
 * layout, so closing it keeps it closed for the rest of the visit (App Router
 * doesn't remount layouts between routes) but a fresh visit sees it again.
 * That avoids a hydration flash or layout shift on first paint, which a
 * persisted-and-read-on-mount version would cause on every page.
 *
 * Temporary by nature — delete this component and its use in app/layout.tsx
 * once the rebuild is finished.
 */
export function SiteNotice() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="border-b border-maroon/20 bg-surface">
      <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-2.5">
        <p className="flex-1 text-[13px] leading-[1.5] text-ink">
          <strong className="font-extrabold">New site, still going up.</strong>{' '}
          We&apos;re rebuilding chmr.ca a page at a time, so some things are missing and some will
          move. The live stream is unaffected. Spot something broken?{' '}
          <Link
            href="/contact"
            className="font-bold text-maroon underline underline-offset-2 hover:no-underline"
          >
            Tell us
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss this notice"
          className="-mr-1 shrink-0 rounded-sm p-1 text-grey transition-colors hover:bg-maroon/10 hover:text-maroon"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
