import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPageSlugs, getPage, getShows, isFiller } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search shows, schedule and pages across chmr.ca.',
};

type Result = { href: string; title: string; snippet: string; kind: 'Show' | 'Page' };

function matches(haystack: string, query: string) {
  return haystack.toLowerCase().includes(query.toLowerCase());
}

/**
 * A plain GET form and a server-rendered result list — no client JavaScript
 * required to search or to read the results (brief §3: "with 47 show pages
 * plus a growing episode archive, [search] is not optional"; §14: "no page
 * requires JavaScript to show its main content"). Scoped today to shows and
 * editorial pages; episodes and articles join once those content types exist.
 */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? '';

  let results: Result[] = [];
  if (query) {
    const [shows, slugs] = await Promise.all([getShows(), getAllPageSlugs()]);

    const showResults: Result[] = shows
      .filter((s) => !isFiller(s.name))
      .filter((s) => matches(s.name, query) || matches(s.description, query))
      .map((s) => ({
        href: `/shows/${s.slug}`,
        title: s.name,
        snippet: s.description || 'No description yet.',
        kind: 'Show',
      }));

    const pages = await Promise.all(slugs.map((slug) => getPage(slug)));
    const pageResults: Result[] = pages
      .filter((p): p is NonNullable<typeof p> => Boolean(p) && p!.slug !== 'home')
      .filter((p) => matches(p.title, query) || matches(p.body, query) || matches(p.description ?? '', query))
      .map((p) => ({
        href: `/${p.slug}`,
        title: p.title,
        snippet: p.description || p.body.replace(/[#*_[\]()]/g, '').slice(0, 140),
        kind: 'Page',
      }));

    results = [...showResults, ...pageResults];
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">Search</h1>
      <form method="get" className="mt-6 flex gap-2">
        <label htmlFor="q" className="sr-only">
          Search shows and pages
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="A show, a host, a page…"
          className="h-11 w-full flex-1 rounded-[3px] border border-line px-3 text-[15px] outline-none focus-visible:border-focus-ring"
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-[3px] bg-maroon px-5 text-[13.5px] font-bold tracking-[.06em] text-white uppercase hover:bg-maroon-dk"
        >
          Search
        </button>
      </form>

      {query && (
        <p className="caption mt-6">
          {results.length} result{results.length === 1 ? '' : 's'} for &ldquo;{query}&rdquo;
        </p>
      )}

      <ul className="mt-4 divide-y divide-line">
        {results.map((r) => (
          <li key={r.href} className="py-4">
            <span className="tag mb-1.5 inline-block">{r.kind}</span>
            <Link href={r.href} className="block card-title text-ink hover:text-maroon">
              {r.title}
            </Link>
            <p className="mt-1 text-sm text-grey">{r.snippet}</p>
          </li>
        ))}
      </ul>

      {query && results.length === 0 && (
        <p className="mt-8 text-grey">
          Nothing matched. Try{' '}
          <Link href="/shows" className="text-maroon underline underline-offset-4">
            browsing all shows
          </Link>{' '}
          or the{' '}
          <Link href="/schedule" className="text-maroon underline underline-offset-4">
            full schedule
          </Link>
          .
        </p>
      )}
    </div>
  );
}
