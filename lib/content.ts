import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import matter from 'gray-matter';

const CONTENT = join(process.cwd(), 'content');

export type PageFrontmatter = {
  title: string;
  slug: string;
  description?: string;
  sourcePage?: string;
  images?: string[];
  files?: string[];
  emails?: string[];
  embeds?: string[];
};

export type Page = PageFrontmatter & { body: string };

export async function getPage(slug: string): Promise<Page | null> {
  try {
    const raw = await readFile(join(CONTENT, 'pages', `${slug}.md`), 'utf8');
    const { data, content } = matter(raw);
    return { ...(data as PageFrontmatter), body: content.trim() };
  } catch {
    return null;
  }
}

/**
 * Slugs that used to render generically through app/[slug]/page.tsx and now
 * have a dedicated, hand-built route under the new IA (CHMR_website_brief.md
 * §4). Their content/pages/*.md files stay as source material for those
 * routes but should not also render at their old flat URL or appear twice in
 * the sitemap — the dedicated route (and next.config.mjs redirect) is
 * authoritative now.
 */
export const MIGRATED_SLUGS = new Set([
  'about',
  'contact',
  'alumni',
  'events',
  'volunteer',
  'join-a-team',
  'submit-your-music',
  'digital-submissions',
  'donate',
  'advertising',
  'member-resources',
  'news',
  'accessibility',
  'open-door',
]);

export async function getAllPageSlugs(): Promise<string[]> {
  const files = await readdir(join(CONTENT, 'pages'));
  return files
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
    .filter((slug) => !MIGRATED_SLUGS.has(slug));
}

/* ------------------------------------------------------------------ shows */

export type Airing = { day: string; start: string; end: string };
export type ShowLink = { type: 'website' | 'email'; value: string; label?: string };

/**
 * The four schedule categories from CHMR_website_brief.md §2 and §5. Most shows
 * don't have this yet — the station is collecting it from hosts — so it stays
 * optional and untyped blocks render as plain, uncoloured schedule cells rather
 * than guessing.
 */
export type ShowType = 'Music' | 'Spoken word' | 'Mixed' | 'News';

export type Show = {
  slug: string;
  name: string;
  description: string;
  image: string | null;
  links: ShowLink[];
  airings: Airing[];
  sourcePages: string[];
  type?: ShowType;
};

export async function getShows(): Promise<Show[]> {
  const raw = await readFile(join(CONTENT, 'shows.json'), 'utf8');
  return JSON.parse(raw) as Show[];
}

export async function getShow(slug: string): Promise<Show | null> {
  const shows = await getShows();
  return shows.find((s) => s.slug === slug) ?? null;
}

/* --------------------------------------------------------------- schedule */

export type ScheduleBlock = {
  programme: string;
  start: string;
  end: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
};

export type Schedule = {
  source: string;
  days: string[];
  byDay: Record<string, ScheduleBlock[]>;
  programmes: string[];
  slotCount: number;
};

export async function getSchedule(): Promise<Schedule> {
  const raw = await readFile(join(CONTENT, 'schedule.json'), 'utf8');
  return JSON.parse(raw) as Schedule;
}

/* ---------------------------------------------------------------- joining */

/** Automated filler between live programmes — not a show with a page of its own. */
export const FILLER_PROGRAMMES = ['Mixed Bag'];

export function isFiller(programme: string): boolean {
  return FILLER_PROGRAMMES.some((f) => f.toLowerCase() === programme.trim().toLowerCase());
}

/** Mirrors the slug rules in tools/extract-shows.mjs so schedule ↔ show links line up. */
export function programmeSlug(name: string): string {
  return name
    .split('\n')[0]
    .toLowerCase()
    .replace(/\(repeat\)/i, '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’!.,()]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * The schedule sheet and the show descriptions are maintained separately and have
 * drifted apart, so a programme in the grid may have no page. Resolve where we can
 * and render plain text where we cannot.
 *
 * "Mixed Bag" is the station's confirmed name for unclaimed time (brief §8): every
 * such block is an *open slot*, not a programme, and is flagged `open` so the
 * schedule can render "Slot available — apply to host" instead of a blank or
 * automated-sounding cell.
 */
export async function getScheduleWithLinks() {
  const [schedule, shows] = await Promise.all([getSchedule(), getShows()]);
  const byShowSlug = new Map(shows.map((s) => [s.slug, s]));

  const byDay: Record<
    string,
    (ScheduleBlock & { slug: string | null; filler: boolean; open: boolean; type: ShowType | null })[]
  > = {};
  for (const day of schedule.days) {
    byDay[day] = (schedule.byDay[day] ?? []).map((block) => {
      const slug = programmeSlug(block.programme);
      const show = byShowSlug.get(slug);
      const open = isFiller(block.programme);
      return {
        ...block,
        programme: open ? 'Slot available' : block.programme.split('\n')[0].trim(),
        slug: !open && show ? slug : null,
        filler: open,
        open,
        type: show?.type ?? null,
      };
    });
  }
  return { ...schedule, byDay };
}

/** Open vs. total broadcast hours across the week, for the recruitment banner. */
export function scheduleOpenStats(byDay: Record<string, { durationMinutes: number; open: boolean }[]>) {
  let openMinutes = 0;
  let totalMinutes = 0;
  for (const blocks of Object.values(byDay)) {
    for (const block of blocks) {
      totalMinutes += block.durationMinutes;
      if (block.open) openMinutes += block.durationMinutes;
    }
  }
  return { openHours: openMinutes / 60, totalHours: totalMinutes / 60 };
}

/** Shows that currently hold a slot in the live schedule, most-scheduled first. */
export async function getShowsOnAir(): Promise<Show[]> {
  const [shows, schedule] = await Promise.all([getShows(), getSchedule()]);
  const scheduled = new Set(
    schedule.programmes.filter((p) => !isFiller(p)).map((p) => programmeSlug(p))
  );
  return shows
    .filter((s) => scheduled.has(s.slug) && !isFiller(s.name))
    .sort((a, b) => a.name.localeCompare(b.name));
}
