import { cn } from '@/lib/utils';

/**
 * "Newfoundland's Only Alternative", set the way it appears in the station's
 * own wordmark: two lines, uppercase, heavy weight, with ONLY picked out in
 * maroon. The header now carries a cropped mark without this text, so this is
 * where the tagline lives as real, selectable, translatable text rather than
 * pixels baked into a PNG.
 *
 * `tone="dark"` swaps to the lighter maroon — #8B1A1A on the near-black footer
 * is close to unreadable, #B03535 holds up.
 */
export function Tagline({
  tone = 'light',
  className,
}: {
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <p
      className={cn(
        'font-extrabold uppercase leading-[1.06] tracking-[.01em]',
        tone === 'dark' ? 'text-white' : 'text-ink',
        className
      )}
    >
      Newfoundland&apos;s
      <br />
      <span className={tone === 'dark' ? 'text-maroon-lt' : 'text-maroon'}>Only</span> Alternative
    </p>
  );
}
