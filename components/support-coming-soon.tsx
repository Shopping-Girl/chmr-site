import Link from 'next/link';
import { UnderConstruction } from '@/components/under-construction';

/**
 * Stand-in for every page under /support while the section is switched off
 * (`supportSectionLive` in lib/config.ts).
 *
 * The real pages are fully built and still in the repo — membership tiers,
 * donate form, sponsorship, supporters wall. They're behind an early return,
 * not deleted, because the station asked for this "for now". Flipping the flag
 * back to true restores all of it with no other change.
 *
 * Every one of these pages asks for money, and none of them can take it yet:
 * there's no payment processor, so each was already degrading to a pre-filled
 * email. Switching the section off is a defensible call until billing exists.
 */
export function SupportComingSoon({ title, blurb }: { title: string; blurb: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">{title}</h1>
      <p className="lead mt-4">{blurb}</p>

      <div className="mt-8">
        <UnderConstruction>
          <p>
            This page isn&apos;t ready yet. CHMR is still setting up how it takes payments, so
            there&apos;s nothing here to sign up for or give to right now.
          </p>
        </UnderConstruction>
      </div>

      <p className="mt-8 text-sm text-grey">
        In the meantime, the most useful thing you can do is{' '}
        <Link href="/get-involved" className="text-maroon underline underline-offset-4">
          get involved
        </Link>{' '}
        — hosting a show and volunteering both cost nothing. Questions can go through{' '}
        <Link href="/contact" className="text-maroon underline underline-offset-4">
          Contact
        </Link>
        .
      </p>
    </div>
  );
}
