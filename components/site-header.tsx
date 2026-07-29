'use client';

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

/** Compact play control for the collapsed (mobile/tablet) header — "one tap
 * without opening the menu" (CHMR_website_brief.md §14 Mobile). Shares the
 * StreamProvider context with the fixed bottom bar, so pressing it here and
 * pressing play down there are the same button. */
function LiveButton() {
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
    <header className="sticky top-0 z-40 h-[76px] border-b border-line bg-white">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-7 px-4">
        {/* Real wordmark (chmr_logo.png, 498×99) is not yet in this repo — see
            Knowledge.MD "what is still unfinished". Text lockup stands in
            until the asset is supplied, same clear-space and link-home rule. */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-maroon text-sm font-extrabold text-white">
            C
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-ink">
              {station.name} <span className="text-maroon">{station.frequency}</span>
            </span>
            <span className="hidden text-[11px] text-grey sm:block">{station.tagline}</span>
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((item) =>
            item.children ? (
              <DropdownMenu key={item.label}>
                <DropdownMenuTrigger asChild>
                  <button
                    className={cn(
                      'rounded-sm px-3 py-2 text-[13.5px] font-bold tracking-[.06em] uppercase text-ink hover:text-maroon',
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
                  'rounded-sm px-3 py-2 text-[13.5px] font-bold tracking-[.06em] uppercase text-ink hover:text-maroon',
                  isActive(item.href) && 'text-maroon'
                )}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="Search">
            <Link href="/search">
              <Search className="size-[18px] opacity-60" />
            </Link>
          </Button>

          <Button asChild variant="outline" size="sm" className="hidden lg:inline-flex">
            <Link href="/support/donate">Donate</Link>
          </Button>

          <div className="hidden lg:inline-flex">
            <LiveButton />
          </div>

          <div className="lg:hidden">
            <LiveButton />
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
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
                        'block rounded-md px-2 py-2 font-bold uppercase tracking-wide text-[13.5px] hover:bg-cream-lt',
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
                            className="rounded-md px-2 py-1.5 text-sm text-grey hover:bg-cream-lt hover:text-foreground"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link
                  href="/support/donate"
                  onClick={() => setOpen(false)}
                  className="mt-3 rounded-md bg-maroon px-3 py-2.5 text-center text-[13.5px] font-bold uppercase tracking-wide text-white"
                >
                  Donate
                </Link>
                <Link
                  href="/search"
                  onClick={() => setOpen(false)}
                  className="mt-1 rounded-md px-2 py-2 text-center text-sm text-grey hover:bg-cream-lt"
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
