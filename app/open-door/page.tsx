import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Markdown } from '@/components/markdown';
import { EpisodeList, type Episode } from '@/components/episode-list';
import { getPage } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Open Door',
  description:
    "Open Door — CHMR-FM's Local Journalism Initiative newsmagazine on newcomer, immigrant, refugee and international student issues in Newfoundland and Labrador.",
};

/**
 * The three real recordings that exist for Open Door (capture/uploads —
 * carried over from the live site, matched to the real story text in
 * content/pages/open-door.md). There is no episode archive system yet
 * (brief phase 4), so this is a fixed list of what actually exists rather
 * than a CMS-backed feed — no invented dates, no "load more" for episodes
 * that don't exist. Durations measured directly from each file (afinfo).
 */
const EPISODES: Episode[] = [
  {
    slug: 'ballroom-bipoc-community',
    title: "St. John's holds first ballroom event for the BIPOC community (NL)",
    description:
      "St. John's Pride hosted the city's first ballroom function on July 11, 2026, a free workshop and evening ball called Legends, Statements and Stars built specifically for Black, Indigenous and people of colour. St. John's Pride board member Laurabel Mba helped organize the event and brought in Toronto's Kiki House of Constantine to lead it, calling ballroom a form of protest with roots in Black queer history. It's the first time the culture has come to Newfoundland and Labrador.",
    audioUrl: '/uploads/4/0/4/1/40417335/ballroom_story_1_final.mp3',
    durationSeconds: 673,
  },
  {
    slug: 'tombolo-newcomer-retention',
    title: "Tombolo Multicultural Festival tackles Newfoundland and Labrador's newcomer retention challenge",
    description:
      "Data from Memorial University's immigration research chairs shows that only about half of newcomers stay in Newfoundland and Labrador five years after arriving, making retention a bigger challenge than meeting immigration targets. The Tombolo Multicultural Festival, held at the St. John's farmers market, works to address that gap by giving vendors, performers and newcomer business owners a space to build community connections.",
    audioUrl: '/uploads/4/0/4/1/40417335/tombolo_final_3.mp3',
    durationSeconds: 472,
  },
  {
    slug: 'multicultural-sports-day',
    title: "Multicultural Sports Day helps newcomers feel at home in St. John's",
    description:
      "The Association for New Canadians held its annual Multicultural Sports Day in St. John's, an event now in its fourteenth year that brings together people from different cultures and backgrounds. Senior Manager Hussein Baniasad explains how the day helps newcomers feel acknowledged and supported as they adjust to life in a new country.",
    audioUrl: '/uploads/4/0/4/1/40417335/anc_sports_day_07_2026_final_1.mp3',
    durationSeconds: 284,
  },
];

// Everything in open-door.md up to the first story heading — the intro,
// tagline, contact info and support blurb, carried verbatim. The three
// story blocks after this marker are replaced by the playable list below
// instead of being duplicated as plain text.
const STORIES_MARKER = '**St. John’s holds first ballroom event';

export default async function OpenDoorPage() {
  const page = await getPage('open-door');
  if (!page) notFound();

  const splitIndex = page.body.indexOf(STORIES_MARKER);
  const introBody = splitIndex >= 0 ? page.body.slice(0, splitIndex).trim() : page.body;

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
        <Markdown>{introBody}</Markdown>

        <div className="mt-12">
          <p className="section-label">Every episode</p>
          <div className="mt-5">
            <EpisodeList episodes={EPISODES} />
          </div>
          <p className="caption mt-4">More episodes will appear here as they're recorded.</p>
        </div>
      </div>
    </article>
  );
}
