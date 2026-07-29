import type { Metadata } from 'next';
import { ScheduleGrid } from '@/components/schedule-grid';
import { getScheduleWithLinks } from '@/lib/content';
import { scheduleSourceNote } from '@/lib/config';
import { stationToday } from '@/lib/time';

export const metadata: Metadata = {
  title: 'Program Schedule',
  description: "The full weekly broadcast schedule for CHMR-FM 93.5, St. John's, Newfoundland.",
};

// Volunteers maintain the schedule in a shared spreadsheet. Rebuild hourly so
// their edits appear without a deploy — and so "today" stays accurate.
export const revalidate = 3600;

export default async function SchedulePage() {
  const schedule = await getScheduleWithLinks();
  const today = stationToday();
  const defaultDay = schedule.days.includes(today) ? today : schedule.days[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Program Schedule</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          What&apos;s on, all week. {scheduleSourceNote}
        </p>
      </header>

      <ScheduleGrid days={schedule.days} byDay={schedule.byDay} defaultDay={defaultDay} />
    </div>
  );
}
