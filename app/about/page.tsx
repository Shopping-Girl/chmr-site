import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Markdown } from '@/components/markdown';
import { getPage } from '@/lib/content';

export const metadata: Metadata = {
  title: 'About CHMR',
  description: "CHMR-FM 93.5 — campus and community radio from Memorial University of Newfoundland, on air since 1961.",
};

/**
 * Brief §7: "A short mission statement for the top. The history is excellent
 * but it is not an introduction." No mission statement has been written yet
 * (workbook §4: "Station manager — To do") — the callout below marks that gap
 * honestly rather than inventing one, and the real 1951-onward history
 * (content/pages/about.md) carries across verbatim underneath.
 */
export default async function AboutPage() {
  const page = await getPage('about');
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">About CHMR</h1>

      <div className="callout mt-6">
        <p className="text-[15px]">
          A short mission statement belongs here, written by the station — see{' '}
          <em>CHMR_content_workbook.xlsx</em>, tab 4. What follows is the station&apos;s own
          history, unchanged.
        </p>
      </div>

      <div className="mt-10">
        <Markdown>{page.body}</Markdown>
      </div>

      <div className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm">
        <Link href="/about/team" className="text-maroon underline underline-offset-4">
          Staff &amp; board
        </Link>
        <Link href="/about/alumni" className="text-maroon underline underline-offset-4">
          Alumni community
        </Link>
        <Link href="/about/news-department" className="text-maroon underline underline-offset-4">
          News department
        </Link>
        <Link href="/about/policies" className="text-maroon underline underline-offset-4">
          Policies
        </Link>
      </div>
    </div>
  );
}
