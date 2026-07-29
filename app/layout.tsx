import type { Metadata } from 'next';
import { StreamProvider } from '@/components/stream-provider';
import { SiteNotice } from '@/components/site-notice';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { StreamPlayer } from '@/components/stream-player';
import { CookieBanner } from '@/components/cookie-banner';
import { getNowAndNext } from '@/lib/content';
import { station } from '@/lib/config';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(station.url),
  title: {
    default: `${station.name} ${station.frequency} — ${station.tagline}`,
    template: `%s — ${station.name} ${station.frequency}`,
  },
  description: station.description,
  openGraph: {
    siteName: `${station.name} ${station.frequency}`,
    locale: 'en_CA',
    type: 'website',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Refetched on every navigation (the root layout re-renders per request),
  // so this stays reasonably fresh without disturbing playback — that's
  // owned entirely by StreamProvider's client-side state, untouched here.
  const { current, upcoming } = await getNowAndNext(1);

  return (
    <html lang="en">
      <body className="antialiased">
        <StreamProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <SiteNotice />
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <StreamPlayer current={current} next={upcoming[0] ?? null} />
          <CookieBanner />
        </StreamProvider>
      </body>
    </html>
  );
}
