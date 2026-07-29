import type { Metadata } from 'next';
import Link from 'next/link';
import { UnderConstruction } from '@/components/under-construction';

export const metadata: Metadata = {
  title: 'Media Portal',
  description: 'CHMR contributor writing — features, columns, reviews and newcomer voices.',
};

/**
 * Phase 5 in CHMR_website_brief.md §15 — writer accounts, an editor queue and
 * published articles all come after the core rebuild. This stub keeps the URL
 * live and honest rather than 404ing a nav item that has to exist on day one
 * (brief §4 sitemap lists Media Portal as one of the seven main-nav items).
 * The section's own name is still an open question (brief §17.5) — "Media
 * Portal" is the working title, not a final one.
 */
export default function MediaPortalPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">Media Portal</h1>
      <p className="lead mt-4">
        A home for contributor writing — features, columns, reviews and newcomer voices, edited
        and published alongside the station&apos;s on-air programming.
      </p>
      <div className="mt-8">
        <UnderConstruction>
          <p>
            Nothing is published here yet. The section still needs an editor to clear a submission
            queue each week, and terms for the people who write for it.
          </p>
        </UnderConstruction>
      </div>
      <p className="mt-8 text-sm text-grey">
        In the meantime, story tips for <Link href="/open-door" className="text-maroon underline underline-offset-4">Open Door</Link> go
        to <Link href="/open-door/tip" className="text-maroon underline underline-offset-4">the tip form</Link>, and
        general enquiries go through <Link href="/contact" className="text-maroon underline underline-offset-4">Contact</Link>.
      </p>
    </div>
  );
}
