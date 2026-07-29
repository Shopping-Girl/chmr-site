import type { Metadata } from 'next';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Submit your music',
  description: 'How to submit music to CHMR-FM, by post or digitally — terms and conditions included.',
};

/**
 * Terms carry across unchanged per CHMR_website_brief.md §1 ("Music submission
 * terms: Existing wording carries across unchanged") — the paragraphs below
 * are the live site's wording verbatim, not rewritten.
 */
export default function SubmitMusicPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Submit your music</h1>
      <p className="lead mt-4 italic">
        CHMR-FM accepts and encourages submissions from artists. It is preferred that submissions
        are made in mp3 format.
      </p>

      <div className="mt-8">
        <h2 className="headline">Physical submissions</h2>
        <p className="mt-2 text-[15px]">Please send your material to:</p>
        <address className="mt-3 not-italic text-[15px] leading-relaxed">
          {station.mailingAddress.lines.map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
          {station.mailingAddress.city}, {station.mailingAddress.postal}
          <br />
          Attn: Music Director
        </address>
      </div>

      <div className="mt-8">
        <h2 className="headline">Digital submissions</h2>
        <p className="mt-2 text-[15px]">
          Email your material to the Music Director at{' '}
          <a href={`mailto:${station.roles.musicDirector.email}`} className="text-maroon underline underline-offset-4">
            {station.roles.musicDirector.email}
          </a>
          .
        </p>
      </div>

      <div className="callout mt-10">
        <h2 className="card-title">Terms and conditions</h2>
        <div className="mt-3 space-y-4 text-sm text-grey">
          <p>
            While we make every attempt to enter all full-length submissions into our library,
            space is limited, forcing us at times to be more selective. All releases submitted to
            CHMR shall become the property of CHMR. By submitting your release to CHMR for
            airplay, you are also authorizing us to dispose of it in any manner including, but not
            limited to, on-air giveaways and fundraising sales, irrespective of any notice,
            written or otherwise, to the contrary. In the case of the latter, the price will be
            determined by CHMR.
          </p>
          <p>
            CHMR respects the work of all artists and does not condone file sharing or the copying
            of CDs, and we do have policies against it. However, the nature of campus radio is
            such that a large number of people have constant — and usually unsupervised — access
            to your music at all times. As such, it is impossible for us to guarantee that file or
            CD copying won&apos;t happen. We cannot constantly monitor your material. As such we
            will not accept responsibility for any damages caused by the copying or sharing of
            material by our volunteers. By submitting your material to CHMR, you are agreeing to
            waive your rights to pursue legal action in the event of copyright infringement. If
            you do not agree with this, we respectfully request that you refrain from sending your
            material to us. Watermarked material will not be accepted. By sending us your music,
            you are agreeing to these terms and conditions.
          </p>
        </div>
      </div>
    </div>
  );
}
