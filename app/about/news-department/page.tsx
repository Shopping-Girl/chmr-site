import type { Metadata } from 'next';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'News Department',
  description: 'CHMR-FM news department.',
};

/**
 * Brief §4/§7: mandate, team, ethics standard and corrections policy — but
 * whether the news section launches at all is an open question (brief
 * §17.4/§9 workbook: "there is a News Director and an LJI programme, but no
 * published stories... the section should wait rather than sit empty"). This
 * states that plainly instead of inventing a mandate.
 */
export default function NewsDepartmentPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">News Department</h1>
      <p className="lead mt-4">
        CHMR has a News Director and produces Open Door, its current affairs programme funded
        through the Local Journalism Initiative.
      </p>

      <div className="callout mt-8">
        <p className="text-[15px]">
          A general news section — regular stories, an ethics standard, a corrections policy —
          hasn&apos;t launched yet, because there&apos;s no regular news output beyond Open Door
          to put in it. The station needs to decide whether to launch this section now or wait
          (<em>CHMR_content_workbook.xlsx</em>, tab 9, question 4). Once that&apos;s settled, the
          homepage news band (currently off — see <code className="rounded-sm bg-white px-1">lib/config.ts</code>)
          switches on with no further code change.
        </p>
      </div>

      <p className="mt-8 text-[15px]">
        News Director: <strong>{station.roles.newsDirector.name}</strong>,{' '}
        <a href={`mailto:${station.roles.newsDirector.email}`} className="text-maroon underline underline-offset-4">
          {station.roles.newsDirector.email}
        </a>
      </p>
    </div>
  );
}
