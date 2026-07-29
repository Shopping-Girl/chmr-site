import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

/**
 * Renders the Markdown produced by tools/extract-pages.mjs.
 *
 * Images come straight from the old Weebly uploads and carry no intrinsic
 * dimensions, so they use a plain <img> with lazy loading rather than
 * next/image — width/height would have to be invented.
 */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn('prose', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Keep the page's own <h1> authoritative; demote content headings.
          h1: ({ children }) => <h2>{children}</h2>,
          img: ({ src, alt }) =>
            typeof src === 'string' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={alt ?? ''} loading="lazy" decoding="async" />
            ) : null,
          a: ({ href, children }) => {
            const external = typeof href === 'string' && /^https?:\/\//.test(href);
            return (
              <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="scroll-x">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
