import Link from 'next/link';

/**
 * "The schedule is therefore also a recruitment tool, and that is a core
 * feature, not decoration." — CHMR_website_brief.md §0, §8.
 */
export function RecruitmentBanner() {
  return (
    <div className="callout mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[15px]">
        <strong>Thinking about hosting a show?</strong> Any slot marked <em>available</em> below is
        open right now. Training takes an afternoon and you can be on air within a few weeks.{' '}
        <Link href="/get-involved/host-a-show" className="font-bold text-maroon underline-offset-4 hover:underline">
          Apply for a slot →
        </Link>
      </p>
    </div>
  );
}
