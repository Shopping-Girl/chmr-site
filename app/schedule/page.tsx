import type { Metadata } from 'next';
import { ScheduleGrid } from '@/components/schedule-grid';
import { RecruitmentBanner } from '@/components/recruitment-banner';
import { getScheduleWithLinks, scheduleOpenStats } from '@/lib/content';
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
  const { openHours, totalHours } = scheduleOpenStats(schedule.byDay);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="mb-8">
        <h1 className="page-title">Program Schedule</h1>
        <p className="lead mt-4">What&apos;s on, all week. {scheduleSourceNote}</p>
      </header>

      <RecruitmentBanner openHours={openHours} totalHours={totalHours} />

      <ScheduleGrid days={schedule.days} byDay={schedule.byDay} defaultDay={defaultDay} />
    </div>
  );
}
