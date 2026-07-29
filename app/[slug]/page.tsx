import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Markdown } from '@/components/markdown';
import { StationMap } from '@/components/station-map';
import { getAllPageSlugs, getPage } from '@/lib/content';

export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getAllPageSlugs();
  // "home" is rendered by app/page.tsx at the root.
  return slugs.filter((slug) => slug !== 'home').map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description || undefined,
  };
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page || slug === 'home') notFound();

  return (
    <article className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">{page.title}</h1>
        {page.description && (
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{page.description}</p>
        )}
      </header>

      <Markdown>{page.body}</Markdown>

      {slug === 'contact' && <StationMap />}

      {page.embeds && page.embeds.length > 0 && (
        <div className="mt-10 space-y-6">
          {page.embeds.map((src) => (
            <iframe
              key={src}
              src={src}
              className="h-[900px] w-full rounded-md border border-border"
              loading="lazy"
              title="Embedded form"
            />
          ))}
        </div>
      )}
    </article>
  );
}
