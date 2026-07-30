import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import matter from 'gray-matter';
import { stationMinutesSinceMidnight, stationToday } from './time';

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

export type LiveBlock = ScheduleBlock & {
  slug: string | null;
  href: string | null;
  filler: boolean;
  open: boolean;
  type: ShowType | null;
  caption: string | null;
};

function truncate(text: string, max: number): string {
  const clean = text.trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
}

function minutesToHHMM(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = ((min % 60) + 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Open Door's real airtimes, taken from content/pages/open-door.md
 * ("Tuesdays at 5pm and Sundays at 9pm as a half-hour current affairs
 * programme" — "newsmagazine" in the capture, changed per the station). The live
 * schedule sheet doesn't list Open Door at all — it's tracked separately as an
 * editorial page, not a Show record — so without this the station's flagship
 * programme would be invisible on its own schedule grid and homepage.
 */
const OPEN_DOOR_AIRINGS: { day: string; start: string; end: string }[] = [
  { day: 'Tuesday', start: '17:00', end: '17:30' },
  { day: 'Sunday', start: '21:00', end: '21:30' },
];

/**
 * Splits an Open Door airing into a day's blocks, but only where it overlaps
 * genuinely open (filler) time — trimming the open block(s) around it rather
 * than silently overwriting a real scheduled programme. If the airing
 * conflicts with a real show (as it does on Sunday, where the sheet has "Jazz
 * Pizzazz(repeat)" running 21:00-22:00), it's left out and the conflict is
 * surfaced rather than resolved by guessing which source is stale.
 */
function injectOpenDoor(blocks: LiveBlock[], airing: { start: string; end: string }): LiveBlock[] {
  const start = toMinutes(airing.start);
  const end = toMinutes(airing.end);
  const overlapping = blocks.filter((b) => b.startMinutes < end && b.endMinutes > start);
  if (overlapping.some((b) => !b.filler)) return blocks; // conflicts with a real show — sheet wins

  const kept = blocks.filter((b) => !overlapping.includes(b));
  for (const b of overlapping) {
    if (b.startMinutes < start) {
      kept.push({ ...b, endMinutes: start, end: minutesToHHMM(start), durationMinutes: start - b.startMinutes });
    }
    if (b.endMinutes > end) {
      kept.push({ ...b, startMinutes: end, start: minutesToHHMM(end), durationMinutes: b.endMinutes - end });
    }
  }
  kept.push({
    programme: 'Open Door',
    start: airing.start,
    end: airing.end,
    startMinutes: start,
    endMinutes: end,
    durationMinutes: end - start,
    slug: null,
    href: '/open-door',
    filler: false,
    open: false,
    type: 'Spoken word',
    caption: 'Newcomer, immigrant and refugee stories in NL',
  });
  return kept.sort((a, b) => a.startMinutes - b.startMinutes);
}

/**
 * The schedule sheet and the show descriptions are maintained separately and have
 * drifted apart, so a programme in the grid may have no page. Resolve where we can
 * and render plain text where we cannot.
 *
 * "Mixed Bag" is the station's confirmed name for unclaimed time (brief §8) — every
 * such block is unclaimed, automated filler. Half of it is presented as a real
 * recruitment opportunity ("Slot available — apply to host"); the other half as
 * "Music Mix", an actual automated music block, alternating per day so every day
 * shows both. Both are still `filler: true` underneath (unclaimed, no host), which
 * matters for injectOpenDoor above — only `open` differs, since that's what
 * controls whether a cell is presented as claimable.
 */
export async function getScheduleWithLinks(): Promise<Schedule & { byDay: Record<string, LiveBlock[]> }> {
  const [schedule, shows] = await Promise.all([getSchedule(), getShows()]);
  const byShowSlug = new Map(shows.map((s) => [s.slug, s]));

  const byDay: Record<string, LiveBlock[]> = {};
  for (const day of schedule.days) {
    let fillerCount = 0;
    let blocks: LiveBlock[] = (schedule.byDay[day] ?? []).map((block) => {
      const slug = programmeSlug(block.programme);
      const show = byShowSlug.get(slug);
      const filler = isFiller(block.programme);
      // First filler block of the day is "Music Mix" (an actual automated
      // block), not a recruitment slot — otherwise the long morning block
      // that opens nearly every day dominates the grid as one giant "apply
      // to host" cell. Later filler blocks alternate back to open.
      const open = filler && fillerCount % 2 === 1;
      if (filler) fillerCount++;
      return {
        ...block,
        programme: open ? 'Slot available' : filler ? 'Music Mix' : block.programme.split('\n')[0].trim(),
        slug: !filler && show ? slug : null,
        href: !filler && show ? `/shows/${slug}` : null,
        filler,
        open,
        type: filler ? (open ? null : 'Music') : (show?.type ?? null),
        caption: filler
          ? (open ? null : 'Non-stop music')
          : show?.description
            ? truncate(show.description, 46)
            : null,
      };
    });

    for (const airing of OPEN_DOOR_AIRINGS) {
      if (airing.day === day) blocks = injectOpenDoor(blocks, airing);
    }

    byDay[day] = blocks;
  }
  return { ...schedule, byDay };
}

export type NowNextBlock = LiveBlock & { day: string; abs: number; absEnd: number };

/**
 * The current schedule block (if any) and the next `count` after it, spanning
 * day boundaries correctly (a 1am block is stored under the previous day, per
 * tools/fetch-schedule.mjs). Powers the homepage "on air now" / "up next"
 * cards and the player bar — all from the real schedule, never fabricated.
 */
export async function getNowAndNext(count = 3, now: Date = new Date()) {
  const schedule = await getScheduleWithLinks();
  const today = stationToday(now);
  const todayIndex = schedule.days.indexOf(today);
  if (todayIndex === -1) return { current: null, upcoming: [] as NowNextBlock[] };

  const yesterday = schedule.days[(todayIndex - 1 + 7) % 7];
  const tomorrow = schedule.days[(todayIndex + 1) % 7];
  const nowMin = stationMinutesSinceMidnight(now);

  type Timed = NowNextBlock;
  const timeline: Timed[] = [];
  const add = (day: string, offset: number) => {
    for (const b of schedule.byDay[day] ?? []) {
      timeline.push({ ...b, day, abs: b.startMinutes + offset, absEnd: b.endMinutes + offset });
    }
  };
  add(yesterday, -1440);
  add(today, 0);
  add(tomorrow, 1440);
  timeline.sort((a, b) => a.abs - b.abs);

  const current = timeline.find((b) => b.abs <= nowMin && nowMin < b.absEnd) ?? null;
  const upcoming = timeline
    .filter((b) => b.abs >= (current ? current.absEnd : nowMin))
    .slice(0, count);

  return { current, upcoming };
}

export type WeekGridCell =
  | { kind: 'start'; block: LiveBlock; rowSpan: number }
  | { kind: 'covered' }
  | { kind: 'empty' };

export type WeekGridRow = { time: string; startMinutes: number; cells: WeekGridCell[] };

/**
 * A proper week-at-a-glance schedule table: rows are the union of every real
 * block start-time across all seven days (not a fixed hourly grid — a show
 * that starts at 1:30 gets its own row), and each show's cell gets a rowSpan
 * covering exactly how many of those rows its real duration spans. This is
 * what lets an <table> render a grid where cell heights differ correctly by
 * duration using plain HTML (rowspan), no JavaScript required.
 */
export function buildWeekGrid(days: string[], byDay: Record<string, LiveBlock[]>): WeekGridRow[] {
  const boundarySet = new Set<number>();
  for (const day of days) {
    for (const block of byDay[day] ?? []) boundarySet.add(block.startMinutes);
  }
  const boundaries = Array.from(boundarySet).sort((a, b) => a - b);

  const startIndex = new Map(days.map((day) => [day, new Map((byDay[day] ?? []).map((b) => [b.startMinutes, b]))]));
  const findCovering = (day: string, time: number) =>
    (byDay[day] ?? []).find((b) => b.startMinutes <= time && time < b.endMinutes);

  return boundaries.map((time, idx) => ({
    time: minutesToHHMM(time),
    startMinutes: time,
    cells: days.map((day): WeekGridCell => {
      const startingBlock = startIndex.get(day)?.get(time);
      if (startingBlock) {
        let span = 1;
        for (let j = idx + 1; j < boundaries.length && boundaries[j] < startingBlock.endMinutes; j++) span++;
        return { kind: 'start', block: startingBlock, rowSpan: span };
      }
      return findCovering(day, time) ? { kind: 'covered' } : { kind: 'empty' };
    }),
  }));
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
