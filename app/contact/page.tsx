import type { Metadata } from 'next';
import { StationMap } from '@/components/station-map';
import { SimpleMailForm } from '@/components/simple-mail-form';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact CHMR-FM 93.5 — phone lines, addresses, and station directors.',
};

const DIRECTORS = [
  { role: 'Station Manager', ...station.roles.stationManager },
  { role: 'Program Director', ...station.roles.programDirector },
  { role: 'News Director', ...station.roles.newsDirector },
  { role: 'Music Director', ...station.roles.musicDirector },
  { role: 'Technical Director', ...station.roles.technicalDirector },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="page-title">Contact</h1>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="section-label">Phone</h2>
          <dl className="mt-3 space-y-2 text-[15px]">
            <div className="flex justify-between gap-4">
              <dt className="text-grey">Request line</dt>
              <dd>
                <a href={`tel:${station.requestLine.replace(/\D/g, '')}`} className="text-maroon underline underline-offset-4">
                  {station.requestLine}
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-grey">Office</dt>
              <dd>
                <a href={`tel:${station.officeLine.replace(/\D/g, '')}`} className="text-maroon underline underline-offset-4">
                  {station.officeLine}
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-grey">General email</dt>
              <dd>
                <a href={`mailto:${station.generalEmail}`} className="text-maroon underline underline-offset-4">
                  {station.generalEmail}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h2 className="section-label">Addresses</h2>
          <div className="mt-3 space-y-4 text-[15px]">
            <div>
              <p className="text-sm font-bold text-grey">Studio</p>
              <p>
                {station.studioAddress.street}
                <br />
                {station.studioAddress.institution}
                <br />
                {station.studioAddress.city} {station.studioAddress.postal}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-grey">Mailing</p>
              <p>
                {station.mailingAddress.lines.map((line) => (
                  <span key={line}>
                    {line}
                    <br />
                  </span>
                ))}
                {station.mailingAddress.city} {station.mailingAddress.postal}
              </p>
            </div>
          </div>
        </div>
      </div>

      <h2 className="section-label mt-10">Directors</h2>
      <ul className="mt-3 divide-y divide-line">
        {DIRECTORS.map((d) => (
          <li key={d.role} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
            <div>
              <span className="font-bold">{d.role}</span>
              {d.name && <span className="text-grey"> — {d.name}</span>}
            </div>
            {d.email && (
              <a href={`mailto:${d.email}`} className="text-sm text-maroon underline underline-offset-4">
                {d.email}
              </a>
            )}
          </li>
        ))}
      </ul>

      <div className="callout mt-8">
        <p className="text-[15px]">
          Photographs for &ldquo;how to find us&rdquo; and &ldquo;where to park&rdquo; are still
          pending from the station — those headings were empty on the previous site too (see{' '}
          <em>CHMR_content_workbook.xlsx</em>, tab 4).
        </p>
      </div>

      <StationMap />

      <div className="mt-12 border-t border-line pt-10">
        <h2 className="headline">Send a message</h2>
        <p className="mt-2 text-[15px] text-grey">Goes to the general station inbox.</p>
        <div className="mt-6">
          <SimpleMailForm toEmail={station.generalEmail} subject="Message from chmr.ca" />
        </div>
      </div>
    </div>
  );
}
