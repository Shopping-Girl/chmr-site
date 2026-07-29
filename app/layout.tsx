import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/theme-provider';
import { StreamProvider } from '@/components/stream-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { StreamPlayer } from '@/components/stream-player';
import { CookieBanner } from '@/components/cookie-banner';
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          <StreamProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
            >
              Skip to content
            </a>
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
            <StreamPlayer />
            <CookieBanner />
          </StreamProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
