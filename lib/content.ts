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

export async function getAllPageSlugs(): Promise<string[]> {
  const files = await readdir(join(CONTENT, 'pages'));
  return files.filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
}

/* ------------------------------------------------------------------ shows */

export type Airing = { day: string; start: string; end: string };
export type ShowLink = { type: 'website' | 'email'; value: string; label?: string };

export type Show = {
  slug: string;
  name: string;
  description: string;
  image: string | null;
  links: ShowLink[];
  airings: Airing[];
  sourcePages: string[];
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
 */
export async function getScheduleWithLinks() {
  const [schedule, shows] = await Promise.all([getSchedule(), getShows()]);
  const known = new Set(shows.map((s) => s.slug));

  const byDay: Record<string, (ScheduleBlock & { slug: string | null; filler: boolean })[]> = {};
  for (const day of schedule.days) {
    byDay[day] = (schedule.byDay[day] ?? []).map((block) => {
      const slug = programmeSlug(block.programme);
      return {
        ...block,
        programme: block.programme.split('\n')[0].trim(),
        slug: known.has(slug) ? slug : null,
        filler: isFiller(block.programme),
      };
    });
  }
  return { ...schedule, byDay };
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
