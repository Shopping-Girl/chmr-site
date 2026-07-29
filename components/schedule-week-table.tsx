import Link from 'next/link';
import type { ShowType, WeekGridRow } from '@/lib/content';
import { displayTime } from '@/lib/time';
import { scheduleTypeStyle } from '@/lib/schedule-visuals';
import { cn } from '@/lib/utils';

/**
 * The full week at a glance — brief §14 Mobile: "grid on desktop... Schedule
 * is a list below 1024px, not a grid." A plain HTML table with real rowSpan
 * per show's actual duration (see lib/content.ts#buildWeekGrid), so it needs
 * no JavaScript to render correctly.
 */
export function ScheduleWeekTable({
  days,
  rows,
  activeTypes,
  current,
}: {
  days: string[];
  rows: WeekGridRow[];
  activeTypes: Set<ShowType>;
  current: { day: string; startMinutes: number } | null;
}) {
  return (
    <div className="scroll-x rounded-[4px] border border-line">
      <table className="w-full min-w-[900px] table-fixed border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-20 border-r border-white/20 bg-maroon px-3 py-3 text-left text-xs font-bold tracking-wide text-white uppercase">
              Time
            </th>
            {days.map((day, i) => (
              <th
                key={day}
                className={cn(
                  'bg-maroon px-3 py-3 text-left text-xs font-bold tracking-wide text-white uppercase',
                  i < days.length - 1 && 'border-r border-white/20'
                )}
              >
                {day.slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.startMinutes} className="border-t border-line">
              <td className="whitespace-nowrap border-r border-line px-3 py-2 align-top font-mono text-xs text-grey">
                {displayTime(row.time)}
              </td>
              {row.cells.map((cell, i) => {
                const lastCol = i === days.length - 1;

                if (cell.kind === 'covered') return null;
                if (cell.kind === 'empty') {
                  return <td key={i} className={cn('px-3 py-2', !lastCol && 'border-r border-line')} />;
                }

                const { block, rowSpan } = cell;
                const style = scheduleTypeStyle(block.type);
                const dimmed = activeTypes.size > 0 && block.type && !activeTypes.has(block.type) && !block.open;
                const isLive = current && days[i] === current.day && block.startMinutes === current.startMinutes;

                return (
                  <td
                    key={i}
                    rowSpan={rowSpan}
                    className={cn(
                      'px-3 py-2 align-top',
                      block.open ? 'border border-dashed border-maroon/40 bg-surface-lt' : cn(style?.bg, !lastCol && 'border-r border-line'),
                      isLive && 'relative outline outline-2 -outline-offset-2 outline-live',
                      dimmed && 'opacity-30'
                    )}
                  >
                    {isLive && (
                      <span className="mb-1 flex items-center gap-1 text-[10px] font-extrabold tracking-wide text-live uppercase">
                        <span className="size-1.5 rounded-full bg-live" aria-hidden />
                        On air
                      </span>
                    )}
                    {block.open ? (
                      <>
                        <Link
                          href="/get-involved/host-a-show"
                          className="block text-[13px] font-bold text-maroon underline-offset-4 hover:underline"
                        >
                          Slot available
                        </Link>
                        <Link
                          href="/get-involved/host-a-show"
                          className="mt-0.5 block text-xs text-maroon hover:underline"
                        >
                          Apply to host →
                        </Link>
                      </>
                    ) : block.href ? (
                      <>
                        <Link href={block.href} className="block text-[13px] font-bold text-ink hover:text-maroon">
                          {block.programme}
                        </Link>
                        {block.caption && <p className="mt-0.5 text-xs text-grey">{block.caption}</p>}
                      </>
                    ) : (
                      <>
                        <span className="block text-[13px] font-bold text-ink">{block.programme}</span>
                        {block.caption && <p className="mt-0.5 text-xs text-grey">{block.caption}</p>}
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
