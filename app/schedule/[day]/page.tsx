import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ScheduleGrid } from '@/components/schedule-grid';
import { RecruitmentBanner } from '@/components/recruitment-banner';
import { getScheduleWithLinks, scheduleOpenStats } from '@/lib/content';
import { station } from '@/lib/config';

export const dynamicParams = false;
export const revalidate = 3600;

/**
 * A page per weekday. The old Weebly site had monday.html … sunday.html and
 * those URLs get real destinations here rather than a query string, which keeps
 * each day independently indexable.
 */
export async function generateStaticParams() {
  const { days } = await getScheduleWithLinks();
  return days.map((day) => ({ day: day.toLowerCase() }));
}

async function resolveDay(day: string) {
  const schedule = await getScheduleWithLinks();
  const match = schedule.days.find((d) => d.toLowerCase() === day.toLowerCase());
  return match ? { schedule, day: match } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ day: string }>;
}): Promise<Metadata> {
  const resolved = await resolveDay((await params).day);
  if (!resolved) return {};
  return {
    title: `${resolved.day} Schedule`,
    description: `What's on ${resolved.day} on ${station.name} ${station.frequency}.`,
  };
}

export default async function ScheduleDayPage({ params }: { params: Promise<{ day: string }> }) {
  const resolved = await resolveDay((await params).day);
  if (!resolved) notFound();

  const { schedule, day } = resolved;
  const { openHours, totalHours } = scheduleOpenStats({ [day]: schedule.byDay[day] ?? [] });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <Link href="/schedule" className="inline-flex items-center gap-1.5 text-sm text-grey hover:text-foreground">
        <ArrowLeft className="size-4" /> Full week
      </Link>

      <header className="mt-6 mb-8">
        <h1 className="page-title">{day}</h1>
        <p className="lead mt-4">
          {station.name} {station.frequency} — {day} programming.
        </p>
      </header>

      <RecruitmentBanner openHours={openHours} totalHours={totalHours} />

      <ScheduleGrid days={schedule.days} byDay={schedule.byDay} defaultDay={day} activeTypes={new Set()} />
    </div>
  );
}
