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
}: {
  days: string[];
  rows: WeekGridRow[];
  activeTypes: Set<ShowType>;
}) {
  return (
    <div className="scroll-x rounded-[4px] border border-line">
      <table className="w-full min-w-[900px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-20 bg-maroon px-3 py-3 text-left text-xs font-bold tracking-wide text-white uppercase">
              Time
            </th>
            {days.map((day) => (
              <th
                key={day}
                className="bg-maroon px-3 py-3 text-left text-xs font-bold tracking-wide text-white uppercase"
              >
                {day.slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.startMinutes} className="border-t border-line">
              <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-xs text-grey">
                {displayTime(row.time)}
              </td>
              {row.cells.map((cell, i) => {
                if (cell.kind === 'covered') return null;
                if (cell.kind === 'empty') {
                  return <td key={i} className="px-3 py-2" />;
                }

                const { block, rowSpan } = cell;
                const style = scheduleTypeStyle(block.type);
                const dimmed = activeTypes.size > 0 && block.type && !activeTypes.has(block.type) && !block.open;

                return (
                  <td
                    key={i}
                    rowSpan={rowSpan}
                    className={cn(
                      'px-3 py-2 align-top',
                      block.open ? 'border border-dashed border-maroon/40 bg-cream-lt' : style?.bg,
                      dimmed && 'opacity-30'
                    )}
                  >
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
