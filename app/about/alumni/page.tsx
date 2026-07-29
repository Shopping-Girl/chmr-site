import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Markdown } from '@/components/markdown';
import { getPage } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Alumni Community',
  description: 'Where CHMR alumni have gone on to work — CBC, NTV, VOCM, and beyond.',
};

/**
 * The old site's Alumni Community page (chmr-alumni-community.html) has real,
 * substantial content — the brief's own redirect map (§11) folds it into
 * /about, but collapsing it there would drop the actual list. It's kept as
 * its own page instead, linked from /about, matching the "carry across
 * genuinely good content" principle (brief §1) rather than the literal
 * redirect target.
 */
export default async function AlumniPage() {
  const page = await getPage('alumni');
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">Alumni Community</h1>
      <p className="lead mt-4">Decades of CHMR volunteers who went on to careers across broadcasting and beyond.</p>
      <div className="mt-10">
        <Markdown>{page.body}</Markdown>
      </div>
    </div>
  );
}
