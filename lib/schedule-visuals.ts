import type { ShowType } from '@/lib/content';

/** Schedule-only colours, deliberately pale so black text stays readable
 * (brief §2). Shared between the week-grid table and the day-list view. */
export const SCHEDULE_TYPES: { type: ShowType; bg: string; dot: string }[] = [
  { type: 'Music', bg: 'bg-sched-music', dot: 'bg-sched-music-dot' },
  { type: 'Spoken word', bg: 'bg-sched-spoken', dot: 'bg-sched-spoken-dot' },
  { type: 'Mixed', bg: 'bg-sched-mixed', dot: 'bg-sched-mixed-dot' },
  { type: 'News', bg: 'bg-sched-news', dot: 'bg-sched-news-dot' },
];

export function scheduleTypeStyle(type: ShowType | null) {
  return SCHEDULE_TYPES.find((t) => t.type === type);
}
