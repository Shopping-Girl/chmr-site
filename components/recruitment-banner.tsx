import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * "Roughly half the broadcast week is unclaimed time. [...] The schedule is
 * therefore also a recruitment tool, and that is a core feature, not
 * decoration." — CHMR_website_brief.md §0, §8. Figures are computed live from
 * the schedule sheet (see lib/content.ts) rather than the brief's own
 * reconstructed snapshot, so this stays accurate as the sheet changes.
 */
export function RecruitmentBanner({
  openHours,
  totalHours,
}: {
  openHours: number;
  totalHours: number;
}) {
  const pct = totalHours > 0 ? Math.round((openHours / totalHours) * 100) : 0;

  return (
    <div className="callout mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[15px]">
        <strong>
          {pct}% of the broadcast week is open —
        </strong>{' '}
        about {Math.round(openHours)} hours nobody has claimed yet. Every block marked{' '}
        <em>&ldquo;Slot available&rdquo;</em> below is a real, empty timeslot waiting for a host.
      </p>
      <Button asChild size="sm" className="shrink-0">
        <Link href="/get-involved/host-a-show">Apply to host a show</Link>
      </Button>
    </div>
  );
}
