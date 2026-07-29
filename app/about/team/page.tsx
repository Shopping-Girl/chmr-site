import type { Metadata } from 'next';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Team',
  description: 'CHMR-FM staff and directors.',
};

/**
 * The old site's team page said only "Page is under construction" (brief §7).
 * Names and roles below are real, from the station's own contact page and
 * content workbook (tab 3) — bios and photographs are marked as missing
 * rather than invented, and are DEFAULT OFF for anyone not listed (Person
 * model, brief §5: show_publicly defaults off — nobody appears without
 * agreeing). The Music Director's name and the Board membership are both
 * open questions (brief §17.9, §17.10).
 */
const TEAM = [
  { role: 'Station Manager', ...station.roles.stationManager },
  { role: 'Program Director', ...station.roles.programDirector },
  { role: 'News Director', ...station.roles.newsDirector },
  { role: 'Music Director', ...station.roles.musicDirector },
  { role: 'Technical Director', ...station.roles.technicalDirector },
  { role: 'Open Door host / LJI reporter', ...station.roles.openDoorHost },
];

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">Team</h1>
      <p className="lead mt-4">The people who keep CHMR on the air.</p>

      <ul className="mt-8 divide-y divide-line">
        {TEAM.map((person) => (
          <li key={person.role} className="flex items-center gap-4 py-5">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-surface text-lg font-bold text-maroon-dk">
              {person.name ? person.name.charAt(0) : '?'}
            </div>
            <div>
              <p className="card-title">{person.name ?? <span className="text-grey">Name not yet confirmed</span>}</p>
              <p className="text-sm text-grey">{person.role}</p>
              {person.email && (
                <a href={`mailto:${person.email}`} className="text-sm text-maroon underline underline-offset-4">
                  {person.email}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="callout mt-8">
        <p className="text-[15px]">
          Photographs, one-line bios, and the Board of Directors&apos; membership are still
          pending from the station (<em>CHMR_content_workbook.xlsx</em>, tab 3) — whether the
          Board is listed publicly at all is an open question (tab 9, #10).
        </p>
      </div>
    </div>
  );
}
