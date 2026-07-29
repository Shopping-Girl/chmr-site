import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Markdown } from '@/components/markdown';
import { getPage } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Open Door',
  description:
    "Open Door — CHMR-FM's Local Journalism Initiative newsmagazine on newcomer, immigrant, refugee and international student issues in Newfoundland and Labrador.",
};

/**
 * Uses the `show` template per brief §6/§7 — hero in the show's own colours,
 * tags, subscribe row — but Open Door is the one show with real, already-
 * written copy, and brief §7 says to "carry it across word for word". The
 * banner image and body below are exactly content/pages/open-door.md,
 * unedited; only the surrounding chrome (hero band, tags, airtime callout)
 * is new.
 */
export default async function OpenDoorPage() {
  const page = await getPage('open-door');
  if (!page) notFound();

  return (
    <article>
      {/* Hero: identity only — the show's own verbatim copy (including its
          tagline and airtimes) follows immediately below, so the hero
          doesn't restate it in different words. */}
      <div className="border-b border-line bg-ink text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-4 py-8">
          <span className="tag-station tag">Open Door</span>
          <Link
            href="/open-door/tip"
            className="rounded-[3px] border-2 border-white px-4 py-2 text-[13.5px] font-bold tracking-[.06em] text-white uppercase hover:bg-white/10"
          >
            Send a story tip
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <Markdown>{page.body}</Markdown>
      </div>
    </article>
  );
}
