/**
 * The three real Open Door recordings.
 *
 * These are the MP3s that actually exist in the captured archive
 * (capture/uploads/.../*.mp3), matched to the story text written for each in
 * content/pages/open-door.md. There is no episode archive system yet (brief
 * phase 4), so this is a fixed list of what exists rather than a CMS-backed
 * feed — no invented dates, no pagination for episodes that aren't there.
 * Durations were measured from the files themselves (afinfo), not estimated.
 *
 * Order is newest-first as published on the old site; the first entry is
 * flagged "Latest" in the list UI. When a fourth recording arrives, add it to
 * the top — /open-door and /open-door/[slug] both build from this array, and
 * the new page is generated automatically.
 */
export type Episode = {
  slug: string;
  title: string;
  description: string;
  audioUrl: string;
  durationSeconds: number;
};

export const EPISODES: Episode[] = [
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
    title:
      "Tombolo Multicultural Festival tackles Newfoundland and Labrador's newcomer retention challenge",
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

export function getEpisode(slug: string): Episode | undefined {
  return EPISODES.find((e) => e.slug === slug);
}

/** Minutes, rounded — for "11 min listen" style labels. */
export function episodeMinutes(episode: Episode): number {
  return Math.max(1, Math.round(episode.durationSeconds / 60));
}
