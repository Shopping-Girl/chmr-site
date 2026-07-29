import type { MetadataRoute } from 'next';
import { station } from '@/lib/config';

/**
 * Replaces the Weebly robots.txt, which had accumulated junk entries like
 * `Disallow: /http://#join` from the old site's broken navigation hrefs.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${station.url}/sitemap.xml`,
  };
}
