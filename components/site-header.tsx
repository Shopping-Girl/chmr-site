'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Loader2, Menu, Pause, Play, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { nav, station, streamUrl, streamIsSecure } from '@/lib/config';
import { useStream } from '@/components/stream-provider';
import { cn } from '@/lib/utils';

/** Play/pause icon that reflects the shared stream state. */
function PlayIcon({ className }: { className?: string }) {
  const { state } = useStream();
  if (state === 'loading') return <Loader2 className={cn(className, 'animate-spin')} />;
  if (state === 'playing') return <Pause className={cn(className, 'fill-current')} />;
  return <Play className={cn(className, 'fill-current')} />;
}

/** Full "Listen Live" button for the desktop header — a primary button, not
 * the alarm-red live accent (that's reserved for the live dot/label only). */
function ListenLiveButton() {
  const { state, toggle } = useStream();

  if (!streamIsSecure) {
    return (
      <Button asChild size="sm">
        <a href={streamUrl} target="_blank" rel="noreferrer">
          <Play className="size-3.5 fill-current" /> Listen Live
        </a>
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      onClick={toggle}
      aria-label={state === 'playing' ? 'Pause live stream' : 'Play live stream'}
    >
      <PlayIcon className="size-3.5" /> Listen Live
    </Button>
  );
}

/** Compact play control for the collapsed (mobile/tablet) header — "one tap
 * without opening the menu" (CHMR_website_brief.md §14 Mobile). Shares the
 * StreamProvider context with the fixed bottom bar, so pressing it here and
 * pressing play down there are the same button. */
function MobileLiveButton() {
  const { state, toggle } = useStream();

  if (!streamIsSecure) {
    return (
      <Button asChild size="sm" className="bg-live hover:bg-live/85">
        <a href={streamUrl} target="_blank" rel="noreferrer" aria-label="Open the live stream">
          <span className="size-2 rounded-full bg-white" aria-hidden />
          Live
        </a>
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      onClick={toggle}
      className="bg-live hover:bg-live/85"
      aria-label={state === 'playing' ? 'Pause live stream' : 'Play live stream'}
    >
      {state === 'loading' ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : state === 'playing' ? (
        <Pause className="size-3.5 fill-white" />
      ) : (
        <Play className="size-3.5 fill-white" />
      )}
      Live
    </Button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    // 88px rather than 76: the mark now runs at 64px and needs room to breathe
    // above and below. Nothing else in the codebase keys off this height.
    <header className="sticky top-0 z-40 h-[88px] border-b border-line bg-white">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-3 px-4">
        {/* The station's own mark. chmr-mark.png is the full wordmark
            (capture/uploads/.../published/chmr-top-logo-w-tag.png, 498×99)
            cropped at the 44px gutter that separates the mark from the
            "Newfoundland's Only Alternative" text, so the mark can run larger
            in the same space. The tagline is set as real text in the footer
            instead — see components/tagline.tsx. `priority` because it's above
            the fold on every page. */}
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${station.name} ${station.frequency} — home`}>
          <Image
            src="/chmr-mark.png"
            alt={`${station.name} ${station.frequency}`}
            width={234}
            height={99}
            priority
            className="h-12 w-auto sm:h-16"
          />
        </Link>

        <nav className="ml-2 hidden items-center gap-1 xl:flex" aria-label="Main">
          {nav.map((item) =>
            item.children ? (
              <DropdownMenu key={item.label}>
                <DropdownMenuTrigger asChild>
                  <button
                    className={cn(
                      'rounded-sm px-2 py-2 text-[13px] font-bold tracking-[.04em] whitespace-nowrap uppercase text-ink hover:text-maroon',
                      isActive(item.href) && 'text-maroon'
                    )}
                  >
                    {item.label}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {item.children.map((child) => (
                    <DropdownMenuItem key={child.href} asChild>
                      <Link href={child.href}>{child.label}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-sm px-2 py-2 text-[13px] font-bold tracking-[.04em] whitespace-nowrap uppercase text-ink hover:text-maroon',
                  isActive(item.href) && 'text-maroon'
                )}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Button asChild variant="ghost" size="icon-sm" className="hidden sm:inline-flex" aria-label="Search">
            <Link href="/search">
              <Search className="size-[18px] opacity-60" />
            </Link>
          </Button>

          {/* No Donate button while the /support section is switched off
              (supportSectionLive in lib/config.ts) — it pointed at a page that
              can't take money yet. Restore it alongside the section. */}

          <div className="hidden xl:inline-flex">
            <ListenLiveButton />
          </div>

          <div className="xl:hidden">
            <MobileLiveButton />
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4 pb-8" aria-label="Main">
                {nav.map((item) => (
                  <div key={item.label} className="py-1">
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'block rounded-md px-2 py-2 font-bold uppercase tracking-wide text-[13.5px] hover:bg-surface-lt',
                        isActive(item.href) && 'text-maroon'
                      )}
                    >
                      {item.label}
                    </Link>
                    {item.children && (
                      <div className="ml-3 flex flex-col border-l border-line pl-3">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setOpen(false)}
                            className="rounded-md px-2 py-1.5 text-sm text-grey hover:bg-surface-lt hover:text-foreground"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link
                  href="/search"
                  onClick={() => setOpen(false)}
                  className="mt-3 rounded-md px-2 py-2 text-center text-sm text-grey hover:bg-surface-lt"
                >
                  Search the site
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
