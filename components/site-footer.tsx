import Link from 'next/link';
import { Radio } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { NewsletterSignup } from '@/components/newsletter-signup';
import { externalLinks, nav, station } from '@/lib/config';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2">
              <Radio className="size-5 text-primary" aria-hidden />
              <span className="font-bold">
                {station.name} <span className="text-primary">{station.frequency}</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{station.description}</p>
          </div>

          {nav
            .filter((item) => item.children)
            .slice(0, 2)
            .map((item) => (
              <div key={item.label}>
                <h2 className="text-sm font-semibold">{item.label}</h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {item.children!.map((child) => (
                    <li key={child.href}>
                      <Link href={child.href} className="hover:text-foreground">
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          <div>
            <h2 className="text-sm font-semibold">Contact</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                Requests:{' '}
                <a href={`tel:${station.requestLine.replace(/\D/g, '')}`} className="hover:text-foreground">
                  {station.requestLine}
                </a>
              </li>
              <li>
                Office:{' '}
                <a href={`tel:${station.officeLine.replace(/\D/g, '')}`} className="hover:text-foreground">
                  {station.officeLine}
                </a>
              </li>
              <li>
                {station.address.street}
                <br />
                {station.address.institution}
                <br />
                {station.address.city} {station.address.postal}
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <NewsletterSignup />

        <Separator className="my-8" />

        <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {station.name}. Broadcasting from Memorial University of
            Newfoundland.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href={externalLinks.facebook} className="hover:text-foreground" rel="noreferrer" target="_blank">
              Facebook
            </a>
            <a href={externalLinks.mun} className="hover:text-foreground" rel="noreferrer" target="_blank">
              MUN
            </a>
            <a href={externalLinks.ncra} className="hover:text-foreground" rel="noreferrer" target="_blank">
              NCRA
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
