import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Markdown } from '@/components/markdown';
import { EpisodeList } from '@/components/episode-list';
import { EPISODES } from '@/lib/open-door';
import { getPage } from '@/lib/content';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Open Door',
  description:
    "Open Door — CHMR-FM's current affairs programme on newcomer, immigrant, refugee and international student issues in Newfoundland and Labrador, funded through the Local Journalism Initiative.",
};

// Everything in open-door.md up to the first story heading — the intro,
// tagline, contact info and support blurb, carried verbatim. The three
// story blocks after this marker are replaced by the playable list below
// instead of being duplicated as plain text.
const STORIES_MARKER = '**St. John’s holds first ballroom event';

/**
 * The show's own banner, lifted out of the markdown body so it can run at
 * hero width. Left in the prose it inherited `.prose`'s 65ch measure, which
 * made it both narrower than the text column and visibly off-centre.
 */
const BANNER = '/uploads/4/0/4/1/40417335/open-door-banner_orig.png';

export default async function OpenDoorPage() {
  const page = await getPage('open-door');
  if (!page) notFound();

  const splitIndex = page.body.indexOf(STORIES_MARKER);
  const introBody = (splitIndex >= 0 ? page.body.slice(0, splitIndex) : page.body)
    .replace(`![](${BANNER})`, '')
    .trim();

  return (
    <article>
      {/* The banner is the hero. There used to be a black band above it
          carrying an "Open Door" tag and the tip button, but the banner says
          the show's name far louder than the tag did, and a near-black slab
          sitting on top of the banner's blue read as an unrelated element. */}
      <div className="mx-auto max-w-5xl px-4 pt-8 md:pt-10">
        <Image
          src={BANNER}
          alt="Open Door"
          width={1600}
          height={500}
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="w-full rounded-[4px]"
        />
      </div>

      {/* Same max-width as the banner, so the text below starts on the
          banner's left edge instead of floating as a narrower centred block. */}
      <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
        {/* The show's credits, up front rather than buried in the prose:
            when it airs, who makes it, and who pays for it. Every value here
            is real — airtimes from content/pages/open-door.md (the same ones
            injected into the schedule grid), host from lib/config.ts, funder
            named in the show's own copy. */}
        <dl className="flex flex-wrap gap-x-10 gap-y-3 border-b border-line pb-6 text-[13.5px]">
          <div>
            <dt className="eyebrow text-grey">On air</dt>
            <dd className="mt-1 font-semibold">Tuesdays 5:00 PM · Sundays 9:00 PM</dd>
          </div>
          <div>
            <dt className="eyebrow text-grey">Host</dt>
            <dd className="mt-1 font-semibold">{station.roles.openDoorHost.name}</dd>
          </div>
          <div>
            <dt className="eyebrow text-grey">Funded by</dt>
            <dd className="mt-1 font-semibold">
              Community Radio Fund of Canada, through the Local Journalism Initiative
            </dd>
          </div>
        </dl>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:gap-10">
          {/* Justified, with `hyphens-auto` — without it, justified text at
              this measure opens ugly gaps between words. The <html lang="en">
              in the root layout is what lets the browser hyphenate at all. */}
          <Markdown className="max-w-none text-justify hyphens-auto">{introBody}</Markdown>

          {/* Alongside the intro rather than above it: someone who has just
              read what the show covers is the person most likely to have a
              story for it. */}
          <aside className="callout h-fit">
            <h2 className="card-title">Have a story for us?</h2>
            <p className="mt-2 text-[14.5px] leading-[1.5]">
              If you or your community have a story that isn&apos;t being told, we want to hear it
              — in any language.
            </p>
            <Button asChild className="mt-4">
              <Link href="/open-door/tip">Send a story tip</Link>
            </Button>
            <p className="caption mt-3 text-[12.5px]">
              Or email{' '}
              <a
                href={`mailto:${station.roles.openDoorHost.email}`}
                className="text-maroon underline underline-offset-4"
              >
                {station.roles.openDoorHost.email}
              </a>
              .
            </p>
          </aside>
        </div>
      </div>

      <section className="border-y border-line bg-surface-lt py-12 md:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <p className="section-label">Every episode — listen any time</p>
          <div className="mt-5">
            <EpisodeList episodes={EPISODES} />
          </div>
          <p className="caption mt-4">More episodes will appear here as they&apos;re recorded.</p>
        </div>
      </section>
    </article>
  );
}
