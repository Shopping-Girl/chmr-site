import type { MetadataRoute } from 'next';
import { getAllPageSlugs, getScheduleWithLinks, getShows, isFiller } from '@/lib/content';
import { station } from '@/lib/config';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, shows, schedule] = await Promise.all([
    getAllPageSlugs(),
    getShows(),
    getScheduleWithLinks(),
  ]);

  const now = new Date();
  const entry = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' | 'monthly') => ({
    url: `${station.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    entry('/', 1, 'daily'),
    entry('/schedule', 0.9, 'weekly'),
    entry('/shows', 0.9, 'weekly'),
    ...schedule.days.map((day) => entry(`/schedule/${day.toLowerCase()}`, 0.7, 'weekly')),
    ...shows
      .filter((s) => !isFiller(s.name))
      .map((s) => entry(`/shows/${s.slug}`, 0.6, 'monthly')),
    ...slugs
      .filter((slug) => slug !== 'home')
      .map((slug) => entry(`/${slug}`, 0.7, 'monthly')),
  ];
}
