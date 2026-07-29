import type { Metadata } from 'next';
import { ScheduleView } from '@/components/schedule-view';
import { RecruitmentBanner } from '@/components/recruitment-banner';
import { buildWeekGrid, getNowAndNext, getScheduleWithLinks } from '@/lib/content';
import { stationToday } from '@/lib/time';

export const metadata: Metadata = {
  title: 'Schedule',
  description: "The full weekly broadcast schedule for CHMR-FM 93.5, St. John's, Newfoundland.",
};

// Volunteers maintain the schedule in a shared spreadsheet. Rebuild hourly so
// their edits appear without a deploy — and so "today" stays accurate.
export const revalidate = 3600;

export default async function SchedulePage() {
  const [schedule, { current }] = await Promise.all([getScheduleWithLinks(), getNowAndNext(1)]);
  const today = stationToday();
  const defaultDay = schedule.days.includes(today) ? today : schedule.days[0];
  const weekRows = buildWeekGrid(schedule.days, schedule.byDay);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="mb-8">
        <h1 className="page-title">Schedule</h1>
        <p className="lead mt-4">
          All times Newfoundland time. Anything marked available is a slot nobody has claimed, and
          it could be yours.
        </p>
      </header>

      <RecruitmentBanner />

      <ScheduleView
        days={schedule.days}
        byDay={schedule.byDay}
        weekRows={weekRows}
        defaultDay={defaultDay}
        current={current ? { day: current.day, startMinutes: current.startMinutes } : null}
      />
    </div>
  );
}
