import { Construction } from 'lucide-react';

/**
 * Shared "this page isn't finished" marker. Uses the same dashed-maroon
 * treatment as an unclaimed slot in the schedule grid, so "not filled in yet"
 * reads the same way everywhere on the site.
 *
 * Deliberately states what's missing rather than just "under construction" —
 * a visitor who knows *why* a page is empty can decide whether to come back.
 */
export function UnderConstruction({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3.5 rounded-[4px] border-2 border-dashed border-maroon/40 bg-surface-lt p-5">
      <Construction className="mt-0.5 size-5 shrink-0 text-maroon" aria-hidden />
      <div>
        <p className="card-title text-maroon">Under construction</p>
        <div className="mt-1.5 text-[15px] leading-[1.55]">{children}</div>
      </div>
    </div>
  );
}
