'use client';

import Link from 'next/link';
import { NewsletterSignup } from '@/components/newsletter-signup';
import { Tagline } from '@/components/tagline';
import { openCookiePreferences } from '@/components/cookie-banner';
import { externalLinks, footerNav, station } from '@/lib/config';

function FooterColumn({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="eyebrow text-white">{title}</h2>
      <ul className="mt-3.5 space-y-2.5 text-sm text-[#C9C9C9]">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink py-12 text-[#C9C9C9]">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <span className="block font-extrabold text-white">
              {station.name} <span className="text-maroon-lt">{station.frequency}</span>
            </span>
            {/* The tagline that used to be baked into the header wordmark,
                set the same way but as real text. */}
            <Tagline tone="dark" className="mt-2 text-[19px]" />
            <p className="mt-4 text-sm text-[#C9C9C9]">{station.description}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="sr-only">Request line</dt>
                <dd>
                  Requests:{' '}
                  <a href={`tel:${station.requestLine.replace(/\D/g, '')}`} className="hover:text-white">
                    {station.requestLine}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Office line</dt>
                <dd>
                  Office:{' '}
                  <a href={`tel:${station.officeLine.replace(/\D/g, '')}`} className="hover:text-white">
                    {station.officeLine}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Studio address</dt>
                <dd>
                  {station.studioAddress.street}, {station.studioAddress.institution}
                  <br />
                  {station.studioAddress.city} {station.studioAddress.postal}
                </dd>
              </div>
              <div>
                <dt className="sr-only">Mailing address</dt>
                <dd>{station.mailingAddress.lines.join(', ')}, {station.mailingAddress.city} {station.mailingAddress.postal}</dd>
              </div>
            </dl>
          </div>

          <FooterColumn title="Listen" links={footerNav.listen} />
          <FooterColumn title="Get involved" links={footerNav.getInvolved} />
          <FooterColumn title="Support" links={footerNav.support} />
        </div>

        <div className="my-8 h-px bg-[#3D3D3D]" />

        <NewsletterSignup />

        <div className="my-8 h-px bg-[#3D3D3D]" />

        <div className="flex flex-col gap-4 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {station.name}. Broadcasting from Memorial University of
            Newfoundland since 1961.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a href={externalLinks.facebook} className="hover:text-white" rel="noreferrer" target="_blank">
              Facebook
            </a>
            <a href={externalLinks.twitter} className="hover:text-white" rel="noreferrer" target="_blank">
              Twitter / X
            </a>
            <a href={externalLinks.ncra} className="hover:text-white" rel="noreferrer" target="_blank">
              NCRA member station
            </a>
            <span className="h-4 w-px bg-[#3D3D3D]" aria-hidden />
            {footerNav.legal.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-white">
                {link.label}
              </Link>
            ))}
            <button type="button" onClick={openCookiePreferences} className="hover:text-white">
              Cookie settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
